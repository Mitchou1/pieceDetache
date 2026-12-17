<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'cash_register')]
#[ORM\UniqueConstraint(name: 'cash_register_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'cash_register_company_id_store_idx', columns: ['company_id', 'store'])]
class CashRegister
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $store;
    #[ORM\Column(type: 'text')]
    public string $name;
}
