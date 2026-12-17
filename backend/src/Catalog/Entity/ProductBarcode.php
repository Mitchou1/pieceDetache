<?php
namespace App\Catalog\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'product_barcode')]
#[ORM\UniqueConstraint(name: 'product_barcode_company_id_code_key', columns: ['company_id', 'code'])]
#[ORM\UniqueConstraint(name: 'product_barcode_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'product_barcode_company_id_product_idx', columns: ['company_id', 'product'])]
class ProductBarcode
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
    public string $code;
}
