<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'stock_transfer_item')]
#[ORM\UniqueConstraint(name: 'stock_transfer_item_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'stock_transfer_item_company_id_product_idx', columns: ['company_id', 'product'])]
#[ORM\Index(name: 'stock_transfer_item_company_id_transfer_idx', columns: ['company_id', 'transfer'])]
class StockTransferItem
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $transfer;
    #[ORM\Column(type: 'guid')]
    public string $product;
    #[ORM\Column(type: 'integer')]
    public int $quantity;
    #[ORM\Column(type: 'integer')]
    public int $received;
    #[ORM\Column(type: 'decimal', precision: 28, scale: 7)]
    public string $cost;
}
