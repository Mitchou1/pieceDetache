<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'account_entry')]
#[ORM\Index(name: 'account_entry_company_id_customer_idx', columns: ['company_id', 'customer'])]
#[ORM\Index(name: 'account_entry_company_id_document_idx', columns: ['company_id', 'document'])]
#[ORM\UniqueConstraint(name: 'account_entry_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'account_entry_company_id_reversal_idx', columns: ['company_id', 'reversal'])]
#[ORM\UniqueConstraint(name: 'account_entry_company_id_reversal_key', columns: ['company_id', 'reversal'])]
#[ORM\Index(name: 'account_entry_company_id_supplier_idx', columns: ['company_id', 'supplier'])]
class AccountEntry
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $customer = null;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $supplier = null;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $document = null;
    #[ORM\Column(type: 'text')]
    public string $kind;
    #[ORM\Column(type: 'bigint')]
    public int $amount;
    #[ORM\Column(type: 'bigint')]
    public int $remaining;
    #[ORM\Column(type: 'boolean')]
    public bool $credit;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $reversal = null;
}
