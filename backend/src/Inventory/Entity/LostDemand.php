<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'lost_demand')]
class LostDemand
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $warehouse;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $product = null;
    #[ORM\Column(type: 'text')]
    public string $query_text;
    #[ORM\Column(type: 'integer')]
    public int $quantity;
    #[ORM\Column(type: 'text')]
    public string $reason;
    #[ORM\Column(type: 'text')]
    public string $status;
}
