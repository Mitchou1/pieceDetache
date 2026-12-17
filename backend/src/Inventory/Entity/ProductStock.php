<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'product_stock')]
#[ORM\UniqueConstraint(name: 'product_stock_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'product_stock_company_id_location_idx', columns: ['company_id', 'location'])]
#[ORM\Index(name: 'product_stock_company_id_product_idx', columns: ['company_id', 'product'])]
#[ORM\Index(name: 'product_stock_company_id_warehouse_idx', columns: ['company_id', 'warehouse'])]
#[ORM\UniqueConstraint(name: 'product_stock_company_id_warehouse_product_key', columns: ['company_id', 'warehouse', 'product'])]
class ProductStock
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $product;
    #[ORM\Column(type: 'guid')]
    public string $warehouse;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $location = null;
    #[ORM\Column(type: 'integer')]
    public int $physical;
    #[ORM\Column(type: 'integer')]
    public int $reserved;
    #[ORM\Column(type: 'integer')]
    public int $transit;
    #[ORM\Column(type: 'integer')]
    public int $quarantine;
    #[ORM\Column(type: 'decimal', precision: 28, scale: 7)]
    public string $average;
    #[ORM\Column(type: 'integer')]
    public int $version;
}
