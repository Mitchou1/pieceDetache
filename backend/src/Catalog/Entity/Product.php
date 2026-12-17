<?php
namespace App\Catalog\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'product')]
#[ORM\Index(name: 'product_company_id_brand_idx', columns: ['company_id', 'brand'])]
#[ORM\Index(name: 'product_company_id_category_idx', columns: ['company_id', 'category'])]
#[ORM\UniqueConstraint(name: 'product_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'product_company_ref_idx', columns: ['company_id', 'ref'])]
class Product
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'text')]
    public string $ref;
    #[ORM\Column(type: 'text')]
    public string $name;
    #[ORM\Column(type: 'guid')]
    public string $category;
    #[ORM\Column(type: 'guid')]
    public string $brand;
    #[ORM\Column(type: 'bigint')]
    public int $price;
    #[ORM\Column(type: 'boolean')]
    public bool $archived;
    #[ORM\Column(type: 'json', options: ['jsonb'=>true])]
    public array $details;
}
