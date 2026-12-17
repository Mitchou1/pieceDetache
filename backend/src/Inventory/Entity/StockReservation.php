<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'stock_reservation')]
#[ORM\UniqueConstraint(name: 'stock_reservation_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'stock_reservation_company_id_line_idx', columns: ['company_id', 'line'])]
#[ORM\Index(name: 'stock_reservation_company_id_stock_idx', columns: ['company_id', 'stock'])]
class StockReservation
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
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $line = null;
    #[ORM\Column(type: 'integer')]
    public int $quantity;
    #[ORM\Column(type: 'integer')]
    public int $released;
}
