<?php
namespace App\Inventory\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'operation')]
#[ORM\UniqueConstraint(name: 'operation_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\UniqueConstraint(name: 'operation_company_id_key_code_key', columns: ['company_id', 'key_code'])]
class Operation
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'text')]
    public string $key_code;
    #[ORM\Column(type: 'text')]
    public string $digest;
    #[ORM\Column(type: 'json', options: ['jsonb'=>true])]
    public array $result;
}
