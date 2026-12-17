<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'customer_address')]
#[ORM\Index(name: 'customer_address_company_id_customer_idx', columns: ['company_id', 'customer'])]
#[ORM\UniqueConstraint(name: 'customer_address_company_id_id_key', columns: ['company_id', 'id'])]
class CustomerAddress
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $customer;
    #[ORM\Column(type: 'text')]
    public string $address;
}
