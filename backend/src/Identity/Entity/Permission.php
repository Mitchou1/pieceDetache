<?php
namespace App\Identity\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'permission')]
#[ORM\UniqueConstraint(name: 'permission_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\UniqueConstraint(name: 'permission_company_id_role_code_key', columns: ['company_id', 'role', 'code'])]
#[ORM\Index(name: 'permission_company_id_role_idx', columns: ['company_id', 'role'])]
class Permission
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $role;
    #[ORM\Column(type: 'text')]
    public string $code;
}
