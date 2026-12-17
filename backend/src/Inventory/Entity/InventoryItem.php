<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'inventory_item')]
#[ORM\UniqueConstraint(name: 'inventory_item_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'inventory_item_company_id_product_idx', columns: ['company_id', 'product'])]
#[ORM\Index(name: 'inventory_item_company_id_session_idx', columns: ['company_id', 'session'])]
#[ORM\UniqueConstraint(name: 'inventory_item_company_id_session_product_key', columns: ['company_id', 'session', 'product'])]
class InventoryItem
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $session;
    #[ORM\Column(type: 'guid')]
    public string $product;
    #[ORM\Column(type: 'integer')]
    public int $expected;
    #[ORM\Column(type: 'integer', nullable: true)]
    public ?int $counted = null;
    #[ORM\Column(type: 'integer')]
    public int $version;
    #[ORM\Column(type: 'text')]
    public string $reason;
}
