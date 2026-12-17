<?php
namespace App\Purchasing\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'supplier')]
#[ORM\UniqueConstraint(name: 'supplier_company_id_code_key', columns: ['company_id', 'code'])]
#[ORM\UniqueConstraint(name: 'supplier_company_id_id_key', columns: ['company_id', 'id'])]
class Supplier
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'text')]
    public string $code;
    #[ORM\Column(type: 'text')]
    public string $name;
    #[ORM\Column(type: 'json', options: ['jsonb'=>true])]
    public array $terms;
}
