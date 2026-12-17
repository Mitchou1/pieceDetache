<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'customer_advance')]
#[ORM\Index(name: 'customer_advance_company_id_customer_idx', columns: ['company_id', 'customer'])]
#[ORM\UniqueConstraint(name: 'customer_advance_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'customer_advance_company_id_payment_idx', columns: ['company_id', 'payment'])]
class CustomerAdvance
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
    public string $customer;
    #[ORM\Column(type: 'bigint')]
    public int $amount;
}
