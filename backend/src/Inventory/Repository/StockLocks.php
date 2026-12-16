<?php
namespace App\Inventory\Repository;
use Doctrine\DBAL\Connection;

final class StockLocks
{
    public function __construct(private Connection $db) {}
    public function lock(string $company,string $warehouse,string $product,int $requested): array
    {
        if (!$this->db->isTransactionActive()) throw new \LogicException('Transaction requise');
        $row=$this->db->fetchAssociative(
            'SELECT id,physical,reserved,version,average FROM product_stock
             WHERE company_id=? AND warehouse=? AND product=? FOR UPDATE',[$company,$warehouse,$product]);
        if (!$row || $requested<1 || $row['physical']-$row['reserved']<$requested) throw new \DomainException('Stock indisponible');
        return $row;
    }
}
