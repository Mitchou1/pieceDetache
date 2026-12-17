<?php
namespace App\Catalog\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'product_attribute')]
#[ORM\Index(name: 'product_attribute_company_id_category_idx', columns: ['company_id', 'category'])]
#[ORM\UniqueConstraint(name: 'product_attribute_company_id_id_key', columns: ['company_id', 'id'])]
class ProductAttribute
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $category;
    #[ORM\Column(type: 'text')]
    public string $name;
}
