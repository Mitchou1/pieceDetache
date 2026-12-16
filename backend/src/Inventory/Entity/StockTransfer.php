<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'stock_transfer')]
class StockTransfer
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $origin;
    #[ORM\Column(type: 'guid')]
    public string $destination;
    #[ORM\Column(type: 'text')]
    public string $status;
}
