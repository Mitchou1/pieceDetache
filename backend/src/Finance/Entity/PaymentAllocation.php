<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'payment_allocation')]
#[ORM\Index(name: 'payment_allocation_company_id_credit_idx', columns: ['company_id', 'credit'])]
#[ORM\Index(name: 'payment_allocation_company_id_debt_idx', columns: ['company_id', 'debt'])]
#[ORM\UniqueConstraint(name: 'payment_allocation_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\UniqueConstraint(name: 'payment_allocation_company_id_operation_debt_key', columns: ['company_id', 'operation', 'debt'])]
#[ORM\Index(name: 'payment_allocation_company_id_operation_idx', columns: ['company_id', 'operation'])]
class PaymentAllocation
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $credit;
    #[ORM\Column(type: 'guid')]
    public string $debt;
    #[ORM\Column(type: 'bigint')]
    public int $amount;
    #[ORM\Column(type: 'guid')]
    public string $operation;
    #[ORM\Column(type: 'boolean')]
    public bool $cancelled;
}
