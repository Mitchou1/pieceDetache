<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'stock_movement')]
#[ORM\Index(name: 'stock_movement_company_id_actor_idx', columns: ['company_id', 'actor'])]
#[ORM\Index(name: 'stock_movement_company_id_document_idx', columns: ['company_id', 'document'])]
#[ORM\UniqueConstraint(name: 'stock_movement_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'stock_movement_company_id_operation_idx', columns: ['company_id', 'operation'])]
#[ORM\UniqueConstraint(name: 'stock_movement_company_id_operation_stock_kind_key', columns: ['company_id', 'operation', 'stock', 'kind'])]
#[ORM\Index(name: 'stock_movement_company_id_stock_created_at_idx', columns: ['company_id', 'stock', 'created_at'])]
#[ORM\Index(name: 'stock_movement_company_id_stock_idx', columns: ['company_id', 'stock'])]
class StockMovement
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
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
