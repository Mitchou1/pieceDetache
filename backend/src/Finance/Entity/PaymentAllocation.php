<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'payment_allocation')]
class PaymentAllocation
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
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
