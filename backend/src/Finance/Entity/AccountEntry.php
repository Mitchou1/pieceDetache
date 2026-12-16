<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'account_entry')]
class AccountEntry
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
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
