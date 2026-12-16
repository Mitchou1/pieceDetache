<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'inventory_item')]
class InventoryItem
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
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
