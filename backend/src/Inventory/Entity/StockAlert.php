<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'stock_alert')]
class StockAlert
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
    #[ORM\Column(type: 'text')]
    public string $kind;
    #[ORM\Column(type: 'integer')]
    public int $threshold;
}
