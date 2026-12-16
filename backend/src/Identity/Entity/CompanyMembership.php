<?php
namespace App\Identity\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'company_membership')]
class CompanyMembership
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $member;
    #[ORM\Column(type: 'guid')]
    public string $role;
}
