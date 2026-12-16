<?php
namespace App\Catalog\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'supplier_offer')]
class SupplierOffer
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $link;
    #[ORM\Column(type: 'decimal', precision: 28, scale: 7)]
    public string $cost;
    #[ORM\Column(type: 'bigint')]
    public int $fees;
    #[ORM\Column(type: 'integer')]
    public int $minimum;
    #[ORM\Column(type: 'integer', nullable: true)]
    public ?int $available = null;
}
