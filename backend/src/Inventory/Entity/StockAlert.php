<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'stock_alert')]
#[ORM\UniqueConstraint(name: 'stock_alert_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'stock_alert_company_id_stock_idx', columns: ['company_id', 'stock'])]
class StockAlert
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
    #[ORM\Column(type: 'text')]
    public string $kind;
    #[ORM\Column(type: 'integer')]
    public int $threshold;
}
