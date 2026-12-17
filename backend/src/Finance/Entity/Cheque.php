<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'cheque')]
#[ORM\UniqueConstraint(name: 'cheque_company_id_bank_ref_key', columns: ['company_id', 'bank', 'ref'])]
#[ORM\UniqueConstraint(name: 'cheque_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'cheque_company_id_payment_idx', columns: ['company_id', 'payment'])]
class Cheque
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $payment;
    #[ORM\Column(type: 'text')]
    public string $bank;
    #[ORM\Column(type: 'text')]
    public string $ref;
    #[ORM\Column(type: 'text')]
    public string $status;
    #[ORM\Column(type: 'date_immutable')]
    public \DateTimeImmutable $expected;
}
