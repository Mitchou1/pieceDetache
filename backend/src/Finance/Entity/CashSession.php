<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'cash_session')]
#[ORM\UniqueConstraint(name: 'active_session', columns: ['company_id', 'register'], options: ['where' => '(closed IS NULL)'])]
#[ORM\Index(name: 'cash_session_company_id_actor_idx', columns: ['company_id', 'actor'])]
#[ORM\UniqueConstraint(name: 'cash_session_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'cash_session_company_id_register_idx', columns: ['company_id', 'register'])]
class CashSession
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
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
