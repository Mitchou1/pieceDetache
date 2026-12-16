<?php
namespace App\Sales\Repository;
use Doctrine\DBAL\Connection;

final class DocumentNumbers
{
    public function __construct(private Connection $db) {}
    public function next(string $company,string $kind,\DateTimeImmutable $instant): int
    {
        if (!$this->db->isTransactionActive()) throw new \LogicException('Transaction requise');
        $period=$instant->setTimezone(new \DateTimeZone('Africa/Tunis'))->format('Y');
        return (int)$this->db->fetchOne(
            'INSERT INTO document_counter(id,company_id,kind,period,last_number)
             VALUES(gen_random_uuid(),?,?,?,1)
             ON CONFLICT(company_id,kind,period) DO UPDATE SET last_number=document_counter.last_number+1
             RETURNING last_number',[$company,$kind,$period]);
    }
}
