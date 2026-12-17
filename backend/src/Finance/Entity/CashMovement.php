<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'cash_movement')]
#[ORM\UniqueConstraint(name: 'cash_movement_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'cash_movement_company_id_payment_idx', columns: ['company_id', 'payment'])]
#[ORM\Index(name: 'cash_movement_company_id_session_idx', columns: ['company_id', 'session'])]
class CashMovement
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $session;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $payment = null;
    #[ORM\Column(type: 'text')]
    public string $kind;
    #[ORM\Column(type: 'bigint')]
    public int $amount;
    #[ORM\Column(type: 'text')]
    public string $reason;
}
