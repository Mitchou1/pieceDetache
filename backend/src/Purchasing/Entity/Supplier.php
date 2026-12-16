<?php
namespace App\Purchasing\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'supplier')]
class Supplier
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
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
