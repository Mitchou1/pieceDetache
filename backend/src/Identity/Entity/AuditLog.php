<?php
namespace App\Identity\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'audit_log')]
#[ORM\Index(name: 'audit_log_company_id_actor_idx', columns: ['company_id', 'actor'])]
#[ORM\UniqueConstraint(name: 'audit_log_company_id_id_key', columns: ['company_id', 'id'])]
class AuditLog
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $actor;
    #[ORM\Column(type: 'text')]
    public string $action;
    #[ORM\Column(type: 'json', options: ['jsonb'=>true])]
    public array $payload;
}
