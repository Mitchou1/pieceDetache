<?php
namespace App\Catalog\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'product_category')]
#[ORM\UniqueConstraint(name: 'product_category_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'product_category_company_id_parent_idx', columns: ['company_id', 'parent'])]
class ProductCategory
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'text')]
    public string $name;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $parent = null;
}
