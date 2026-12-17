<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'stock_transfer')]
#[ORM\Index(name: 'stock_transfer_company_id_destination_idx', columns: ['company_id', 'destination'])]
#[ORM\UniqueConstraint(name: 'stock_transfer_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'stock_transfer_company_id_origin_idx', columns: ['company_id', 'origin'])]
class StockTransfer
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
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
