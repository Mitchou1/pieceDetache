<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'commercial_document')]
#[ORM\Index(name: 'commercial_document_company_id_actor_idx', columns: ['company_id', 'actor'])]
#[ORM\Index(name: 'commercial_document_company_id_created_at_kind_idx', columns: ['company_id', 'created_at', 'kind'])]
#[ORM\Index(name: 'commercial_document_company_id_customer_idx', columns: ['company_id', 'customer'])]
#[ORM\UniqueConstraint(name: 'commercial_document_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\UniqueConstraint(name: 'commercial_document_company_id_kind_number_key', columns: ['company_id', 'kind', 'number'])]
#[ORM\Index(name: 'commercial_document_company_id_supplier_idx', columns: ['company_id', 'supplier'])]
#[ORM\Index(name: 'commercial_document_company_id_warehouse_idx', columns: ['company_id', 'warehouse'])]
class CommercialDocument
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'text')]
    public string $kind;
    #[ORM\Column(type: 'text')]
    public string $number;
    #[ORM\Column(type: 'text')]
    public string $status;
    #[ORM\Column(type: 'guid')]
    public string $warehouse;
    #[ORM\Column(type: 'guid')]
    public string $actor;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $customer = null;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $supplier = null;
    #[ORM\Column(type: 'bigint')]
    public int $net;
    #[ORM\Column(type: 'bigint')]
    public int $total;
    #[ORM\Column(type: 'date_immutable', nullable: true)]
    public ?\DateTimeImmutable $due = null;
    #[ORM\Column(type: 'json', options: ['jsonb'=>true])]
    public array $details;
}
