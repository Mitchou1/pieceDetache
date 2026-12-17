<?php
namespace App\Identity\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'role')]
#[ORM\UniqueConstraint(name: 'role_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\UniqueConstraint(name: 'role_company_id_name_key', columns: ['company_id', 'name'])]
class Role
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'text')]
    public string $name;
}
