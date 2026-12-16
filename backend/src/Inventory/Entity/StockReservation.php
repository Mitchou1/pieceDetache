<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'stock_reservation')]
class StockReservation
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
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $line = null;
    #[ORM\Column(type: 'integer')]
    public int $quantity;
    #[ORM\Column(type: 'integer')]
    public int $released;
}
