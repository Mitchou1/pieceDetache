<?php
namespace App\Reporting;
use App\Shared\Page;
use Doctrine\DBAL\Connection;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

final class ReadModel
{
    public function __construct(private Connection $db) {}
    public function query(string $user,string $company,string $resource,Page $p,?string $id): array
    {
        $db=$this->db;
        if ($resource==='me') return ['id'=>$user];
        if ($resource==='companies') return $db->fetchAllAssociative(
            'SELECT c.id,c.name FROM company c JOIN company_membership m ON m.company_id=c.id WHERE m.member=? AND m.active ORDER BY c.name',[$user]);
        $m=$db->fetchAssociative('SELECT id,role FROM company_membership WHERE member=? AND company_id=? AND active',[$user,$company]);
        if (!$m) throw new AccessDeniedHttpException();
        $rights=$db->fetchFirstColumn('SELECT code FROM permission WHERE company_id=? AND role=?',[$company,$m['role']]);
        if (!in_array($resource,$rights,true)) throw new AccessDeniedHttpException();
        $args=['company'=>$company];
        $scope='t.company_id=:company';
        if (in_array($resource,['stores','warehouses','stocks','dashboard/summary'],true)) {
            $args['membership']=$m['id'];
            $store=match($resource){'stores'=>'t.id','warehouses'=>'t.store',default=>'w.store'};
            $scope.=" AND $store IN (SELECT store FROM user_store_access WHERE company_id=:company AND membership=:membership)";
        }
        if ($resource==='stocks' && $p->warehouse && !$db->fetchOne(
            'SELECT 1 FROM warehouse w JOIN user_store_access a ON a.store=w.store AND a.company_id=w.company_id
             WHERE w.company_id=? AND w.id=? AND a.membership=?',
            [$company, $p->warehouse, $m['id']]
        )) throw new AccessDeniedHttpException();
        $stocks='product_stock t JOIN warehouse w ON w.id=t.warehouse JOIN product p ON p.id=t.product';
        if ($resource==='dashboard/summary') {
            return $db->fetchAssociative("SELECT count(distinct t.product) products,coalesce(sum(t.physical-t.reserved),0) available,count(*) FILTER(WHERE t.physical=t.reserved) shortages FROM $stocks WHERE $scope",$args);
        }
        [$from,$cols,$name]=match($resource){
            'products'=>['product t','t.ref,t.name,t.price,t.category,t.brand','t.name'],
            'stocks'=>[$stocks,'t.product,t.warehouse,p.ref,t.physical,t.reserved,t.physical-t.reserved available,t.transit,t.quarantine','p.ref'],
            'stores'=>['store t','t.name','t.name'],
            'warehouses'=>['warehouse t','t.name,t.store','t.name'],
            'categories'=>['product_category t','t.name,t.parent','t.name'],
            'brands'=>['product_brand t','t.name','t.name'],
            'customers'=>['customer t','t.name,t.code','t.name'],
            'suppliers'=>['supplier t','t.name,t.code','t.name'],
            default=>throw new NotFoundHttpException()
        };
        if ($resource==='products') {
            $scope.=' AND NOT t.archived';
            if ($p->category) { $scope.=' AND t.category=:category'; $args['category']=$p->category; }
            if ($id) { $scope.=' AND t.id=:id'; $args['id']=$id; }
        }
        if ($resource==='stocks' && $p->warehouse) { $scope.=' AND t.warehouse=:warehouse'; $args['warehouse']=$p->warehouse; }
        if ($p->q!=='') {
            $search=$resource==='products'?"concat(t.name,' ',t.ref)":$name;
            $scope.=" AND $search ILIKE :q";
            $args['q']='%'.$p->q.'%';
        }
        $offset=($p->page-1)*$p->limit;
        $rows=$db->fetchAllAssociative("SELECT t.id,$cols FROM $from WHERE $scope ORDER BY $name $p->sort,t.id LIMIT $p->limit OFFSET $offset",$args);
        if ($id) return $rows[0]??throw new NotFoundHttpException();
        return $rows;
    }
}
