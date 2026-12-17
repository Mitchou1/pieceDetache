<?php
namespace App\Organization\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'warehouse_location')]
#[ORM\UniqueConstraint(name: 'warehouse_location_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\UniqueConstraint(name: 'warehouse_location_company_id_warehouse_id_key', columns: ['company_id', 'warehouse', 'id'])]
#[ORM\Index(name: 'warehouse_location_company_id_warehouse_idx', columns: ['company_id', 'warehouse'])]
class WarehouseLocation
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $warehouse;
    #[ORM\Column(type: 'text')]
    public string $code;
}
