<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'cash_session')]
class CashSession
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $register;
    #[ORM\Column(type: 'guid')]
    public string $actor;
    #[ORM\Column(type: 'bigint')]
    public int $opening;
    #[ORM\Column(type: 'bigint', nullable: true)]
    public ?int $counted = null;
    #[ORM\Column(type: 'datetimetz_immutable', nullable: true)]
    public ?\DateTimeImmutable $closed = null;
    #[ORM\Column(type: 'text')]
    public string $reason;
}
