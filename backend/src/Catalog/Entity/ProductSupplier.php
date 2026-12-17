<?php
namespace App\Catalog\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'product_supplier')]
#[ORM\UniqueConstraint(name: 'product_supplier_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'product_supplier_company_id_product_idx', columns: ['company_id', 'product'])]
#[ORM\Index(name: 'product_supplier_company_id_supplier_idx', columns: ['company_id', 'supplier'])]
#[ORM\UniqueConstraint(name: 'product_supplier_company_id_supplier_ref_key', columns: ['company_id', 'supplier', 'ref'])]
class ProductSupplier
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
    #[ORM\Column(type: 'guid')]
    public string $supplier;
    #[ORM\Column(type: 'text')]
    public string $ref;
}
