<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'commercial_document_line')]
#[ORM\Index(name: 'commercial_document_line_company_id_document_idx', columns: ['company_id', 'document'])]
#[ORM\UniqueConstraint(name: 'commercial_document_line_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'commercial_document_line_company_id_product_idx', columns: ['company_id', 'product'])]
class CommercialDocumentLine
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $document;
    #[ORM\Column(type: 'guid')]
    public string $product;
    #[ORM\Column(type: 'integer')]
    public int $quantity;
    #[ORM\Column(type: 'bigint')]
    public int $unit_price;
    #[ORM\Column(type: 'decimal', precision: 28, scale: 7)]
    public string $discount;
    #[ORM\Column(type: 'decimal', precision: 28, scale: 7)]
    public string $vat;
    #[ORM\Column(type: 'bigint')]
    public int $net;
    #[ORM\Column(type: 'bigint')]
    public int $total;
    #[ORM\Column(type: 'decimal', precision: 28, scale: 7)]
    public string $cost;
    #[ORM\Column(type: 'json', options: ['jsonb'=>true])]
    public array $snapshot;
}
