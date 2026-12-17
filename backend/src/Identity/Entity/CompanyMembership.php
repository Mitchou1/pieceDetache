<?php
namespace App\Identity\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'company_membership')]
#[ORM\UniqueConstraint(name: 'company_membership_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'company_membership_company_id_member_idx', columns: ['company_id', 'member'])]
#[ORM\UniqueConstraint(name: 'company_membership_company_id_member_key', columns: ['company_id', 'member'])]
#[ORM\Index(name: 'company_membership_company_id_role_idx', columns: ['company_id', 'role'])]
class CompanyMembership
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $member;
    #[ORM\Column(type: 'guid')]
    public string $role;
    #[ORM\Column(type: 'boolean', options: ['default' => true])]
    public bool $active = true;
}
