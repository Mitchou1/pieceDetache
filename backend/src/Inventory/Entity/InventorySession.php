<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'inventory_session')]
#[ORM\UniqueConstraint(name: 'inventory_session_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'inventory_session_company_id_warehouse_idx', columns: ['company_id', 'warehouse'])]
class InventorySession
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
    public string $status;
    #[ORM\Column(type: 'boolean')]
    public bool $blind;
}
