<?php
namespace App\Catalog\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'supplier_offer')]
#[ORM\UniqueConstraint(name: 'supplier_offer_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'supplier_offer_company_id_link_idx', columns: ['company_id', 'link'])]
class SupplierOffer
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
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
