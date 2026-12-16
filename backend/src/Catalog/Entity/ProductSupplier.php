<?php
namespace App\Catalog\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'product_supplier')]
class ProductSupplier
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $product;
    #[ORM\Column(type: 'guid')]
    public string $supplier;
    #[ORM\Column(type: 'text')]
    public string $ref;
}
