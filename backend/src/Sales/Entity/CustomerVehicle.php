<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'customer_vehicle')]
#[ORM\Index(name: 'customer_vehicle_company_id_customer_idx', columns: ['company_id', 'customer'])]
#[ORM\UniqueConstraint(name: 'customer_vehicle_company_id_id_key', columns: ['company_id', 'id'])]
class CustomerVehicle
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
    #[ORM\Column(type: 'json', options: ['jsonb'=>true])]
    public array $details;
}
