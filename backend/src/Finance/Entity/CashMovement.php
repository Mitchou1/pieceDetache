<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'cash_movement')]
class CashMovement
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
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
