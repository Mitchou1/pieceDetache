<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'stock_movement')]
class StockMovement
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $stock;
    #[ORM\Column(type: 'guid')]
    public string $operation;
    #[ORM\Column(type: 'guid')]
    public string $actor;
    #[ORM\Column(type: 'text')]
    public string $kind;
    #[ORM\Column(type: 'integer')]
    public int $before_qty;
    #[ORM\Column(type: 'integer')]
    public int $delta;
    #[ORM\Column(type: 'integer')]
    public int $after_qty;
    #[ORM\Column(type: 'decimal', precision: 28, scale: 7)]
    public string $cost;
    #[ORM\Column(type: 'text')]
    public string $reason;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $document = null;
}
