<?php
namespace Tests;
use App\Kernel;
use Doctrine\DBAL\Connection;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;

final class FoundationTest extends TestCase
{
    private Kernel $kernel;
    private Connection $db;
    protected function setUp(): void
    {
        self::assertSame('test',getenv('APP_ENV'));
        $this->kernel=new Kernel('test',false);
        $this->kernel->boot();
        $this->db=$this->kernel->getContainer()->get('doctrine')->getConnection();
        $this->db->beginTransaction();
    }
    protected function tearDown(): void
    {
        if (isset($this->db)) $this->db->rollBack();
        $this->kernel->shutdown();
    }
    private function get(string $route,string $token='OWNER',string $company='A',int $status=200): array
    {
        $headers=['HTTP_X_COMPANY_ID'=>in_array($company,['A','B'],true)
            ? $this->db->fetchOne("SELECT md5(?)::uuid",['demo-'.$company]) : $company];
        if ($token) $headers['HTTP_AUTHORIZATION']='Bearer '.getenv($token.'_TOKEN');
        $request=Request::create('/api/v1/'.$route,'GET',[],[],[],$headers);
        $response=$this->kernel->handle($request);
        $this->kernel->terminate($request,$response);
        self::assertSame($status,$response->getStatusCode(),$route.' '.$response->getContent());
        $json=json_decode($response->getContent(),true,flags:JSON_THROW_ON_ERROR);
        if ($status!==200) {
            self::assertSame(['error'=>['status'=>$status,'message'=>\Symfony\Component\HttpFoundation\Response::$statusTexts[$status]]],$json);
        }
        return $json['data']??[];
    }
    public function testNativeLazyProduct(): void
    {
        $em = $this->kernel->getContainer()->get('doctrine')->getManager();
        self::assertTrue($em->getConfiguration()->isNativeLazyObjectsEnabled());
        $row = $this->db->fetchAssociative("SELECT id, ref FROM product WHERE company_id=md5('demo-A')::uuid ORDER BY ref LIMIT 1");
        self::assertIsArray($row);
        $product = $em->getReference(\App\Catalog\Entity\Product::class, $row['id']);
        $reflection = new \ReflectionClass($product);
        self::assertTrue($reflection->isUninitializedLazyObject($product));
        self::assertSame($row['ref'], $product->ref);
        self::assertFalse($reflection->isUninitializedLazyObject($product));
    }
    public function testReadinessAndMapping(): void
    {
        foreach (['health','ready'] as $route) self::assertSame('ok',$this->get($route,'')['status']);
        $em=$this->kernel->getContainer()->get('doctrine')->getManager();
        $metadata=$em->getMetadataFactory()->getAllMetadata();
        self::assertCount(60,$metadata);
        foreach ($metadata as $meta) {
            $cols=$this->db->fetchFirstColumn("SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name=?",[$meta->getTableName()]);
            self::assertEqualsCanonicalizing($meta->getColumnNames(),$cols);
        }
    }
    public function testPostgresInvariants(): void
    {
        $sql = file_get_contents(__DIR__.'/invariants.sql');
        $this->db->executeStatement(explode("SELECT 'PARTFLOW_OK'", $sql)[0]);
        self::assertSame(2, (int)$this->db->fetchOne('SELECT count(*) FROM company'));
    }
    public function testAnonymous(): void
    {
        $this->get('products','','A',401);
    }
    public function testIdentity(): void
    {
        self::assertSame($this->db->fetchOne('SELECT id FROM app_user WHERE token_hash=?',
            [hash('sha256',getenv('OWNER_TOKEN'))]),$this->get('me')['id']);
    }
    public function testOwnProduct(): void
    {
        $a=$this->get('products')[0];
        self::assertSame($a,$this->get('products/'.$a['id']));
    }
    public function testForeignScope(): void
    {
        $this->get('products','OWNER','B',403);
        $this->get('products','SECOND','A',403);
    }
    public function testMalformedScope(): void
    {
        $this->get('products','OWNER','not-a-uuid',400);
        $this->get('products','OWNER','',400);
    }
    public function testUnknownScope(): void
    {
        $this->get('products','OWNER','00000000-0000-4000-8000-000000000099',403);
    }
    public function testInactiveMembership(): void
    {
        $this->db->executeStatement('UPDATE company_membership SET active=false WHERE member=?',[$this->get('me')['id']]);
        self::assertSame([],$this->get('companies'));
        $this->get('products','OWNER','A',403);
    }
    public function testStoreScope(): void
    {
        self::assertSame(['A1'],array_column($this->get('stores','SELLER'),'name'));
        self::assertCount(3,$this->get('stores'));
        self::assertCount(2,$this->get('stores','SECOND','B'));
    }
    public function testWarehouseScope(): void
    {
        $hidden=$this->get('warehouses')[1]['id'];
        self::assertCount(1,$this->get('warehouses','SELLER'));
        $this->get('stocks?warehouse='.$hidden,'SELLER','A',403);
        self::assertCount(3,$this->get('stocks','SELLER'));
    }
    public function testForeignProductIsHidden(): void
    {
        $b=$this->get('products','SECOND','B')[0];
        $this->get('products/'.$b['id'],'OWNER','A',404);
    }
    public function testTenantFilter(): void
    {
        self::assertSame(['Filtre A1','Filtre A2','Filtre A3'],array_column($this->get('products'),'name'));
        self::assertCount(1,$this->get('companies'));
    }
    public function testTenantPagination(): void
    {
        self::assertSame('Filtre B3',$this->get('products?limit=1&page=3','SECOND','B')[0]['name']);
        self::assertSame([],$this->get('products?limit=1&page=4','SECOND','B'));
    }
    public function testTenantSearch(): void
    {
        self::assertSame([],$this->get('products?q=B1'));
        self::assertCount(1,$this->get('products?q=B1','SECOND','B'));
    }
    public function testTenantSummary(): void
    {
        self::assertSame(180,(int)$this->get('dashboard/summary')['available']);
        self::assertSame(96,(int)$this->get('dashboard/summary','SECOND','B')['available']);
        self::assertSame(30,(int)$this->get('dashboard/summary','SELLER')['available']);
    }
    public function testSharedReference(): void
    {
        $a=$this->get('products')[0];
        $b=$this->get('products','SECOND','B')[0];
        self::assertSame('001',$a['ref']);
        self::assertSame($a['ref'],$b['ref']);
        self::assertNotSame($a['id'],$b['id']);
    }
    public function testRolePermissions(): void
    {
        $this->get('suppliers','SELLER','A',403);
        self::assertCount(1,$this->get('suppliers'));
    }
    public function testLists(): void
    {
        foreach (['me','companies','categories','brands','customers','suppliers','stocks','dashboard/summary','warehouses'] as $route)
            self::assertNotEmpty($this->get($route));
        self::assertSame('002',$this->get('products?limit=1&page=2')[0]['ref']);
        self::assertCount(1,$this->get('products?q=A1'));
        $this->get('products?limit=0','OWNER','A',400);
        self::assertSame('20.0000000',$this->db->fetchOne('SELECT average FROM product_stock LIMIT 1'));
    }
    public function testLocksAndNumbers(): void
    {
        $row=$this->db->fetchAssociative('SELECT * FROM product_stock LIMIT 1');
        $numbers=new \App\Sales\Repository\DocumentNumbers($this->db);
        $time=new \DateTimeImmutable('2026-12-31T23:30:00Z');
        $a=$numbers->next($row['company_id'],'DV',$time);
        self::assertSame($a+1,$numbers->next($row['company_id'],'DV',$time));
        $locks=new \App\Inventory\Repository\StockLocks($this->db);
        $keys=[$row['company_id'],$row['warehouse'],$row['product']];
        self::assertSame($row['id'],$locks->lock(...[...$keys,1])['id']);
        $this->expectException(\DomainException::class);
        $locks->lock(...[...$keys,$row['physical']+1]);
    }
    public function testStructure(): void
    {
        $this->db->executeStatement("INSERT INTO company(id,name) VALUES(md5('test')::uuid,'Test')");
        $this->db->executeStatement("INSERT INTO store(id,company_id,name) VALUES(md5('store')::uuid,md5('test')::uuid,'Test')");
        self::assertSame(1,$this->db->executeStatement("INSERT INTO warehouse(id,company_id,store,name) VALUES(gen_random_uuid(),md5('test')::uuid,md5('store')::uuid,'Test')"));
    }
    #[\PHPUnit\Framework\Attributes\DataProvider('violations')]
    public function testConstraints(string $sql,string $state): void
    {
        try { $this->db->executeStatement($sql); self::fail('Écriture acceptée'); }
        catch (\Doctrine\DBAL\Exception\DriverException $e) { self::assertSame($state,$e->getSQLState()); }
    }
    public static function violations(): iterable
    {
        yield ["UPDATE product SET ref='001' WHERE ref='002'",'23505'];
        yield ["UPDATE product_stock SET reserved=physical+1",'23514'];
        yield ["UPDATE warehouse SET store=(SELECT id FROM store WHERE name='B1') WHERE company_id=md5('demo-A')::uuid",'23503'];
        yield ["DELETE FROM stock_movement",'P0001'];
    }
}
