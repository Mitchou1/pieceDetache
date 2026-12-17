<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'payment')]
#[ORM\Index(name: 'payment_company_id_entry_idx', columns: ['company_id', 'entry'])]
#[ORM\UniqueConstraint(name: 'payment_company_id_entry_key', columns: ['company_id', 'entry'])]
#[ORM\UniqueConstraint(name: 'payment_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'payment_company_id_operation_idx', columns: ['company_id', 'operation'])]
class Payment
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $entry;
    #[ORM\Column(type: 'text')]
    public string $method;
    #[ORM\Column(type: 'bigint')]
    public int $amount;
    #[ORM\Column(type: 'guid')]
    public string $operation;
}
