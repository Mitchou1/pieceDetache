<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'supplier_advance')]
#[ORM\UniqueConstraint(name: 'supplier_advance_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'supplier_advance_company_id_payment_idx', columns: ['company_id', 'payment'])]
#[ORM\Index(name: 'supplier_advance_company_id_supplier_idx', columns: ['company_id', 'supplier'])]
class SupplierAdvance
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $payment;
    #[ORM\Column(type: 'guid')]
    public string $supplier;
    #[ORM\Column(type: 'bigint')]
    public int $amount;
}
