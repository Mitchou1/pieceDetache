<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'product_stock')]
class ProductStock
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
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
