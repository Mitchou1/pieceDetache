<?php
namespace App\Purchasing\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'supplier_return')]
#[ORM\Index(name: 'supplier_return_company_id_credit_idx', columns: ['company_id', 'credit'])]
#[ORM\UniqueConstraint(name: 'supplier_return_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'supplier_return_company_id_line_idx', columns: ['company_id', 'line'])]
class SupplierReturn
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $line;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $credit = null;
    #[ORM\Column(type: 'integer')]
    public int $quantity;
    #[ORM\Column(type: 'text')]
    public string $reason;
}
