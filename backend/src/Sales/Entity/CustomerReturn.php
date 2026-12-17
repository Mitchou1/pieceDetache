<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'customer_return')]
#[ORM\Index(name: 'customer_return_company_id_credit_idx', columns: ['company_id', 'credit'])]
#[ORM\UniqueConstraint(name: 'customer_return_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'customer_return_company_id_line_idx', columns: ['company_id', 'line'])]
class CustomerReturn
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
    public string $destination;
    #[ORM\Column(type: 'text')]
    public string $reason;
}
