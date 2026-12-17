<?php
namespace App\Catalog\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'product_price')]
#[ORM\UniqueConstraint(name: 'product_price_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'product_price_company_id_product_idx', columns: ['company_id', 'product'])]
class ProductPrice
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $product;
    #[ORM\Column(type: 'text')]
    public string $tariff;
    #[ORM\Column(type: 'bigint')]
    public int $amount;
    #[ORM\Column(type: 'decimal', precision: 28, scale: 7)]
    public string $vat;
}
