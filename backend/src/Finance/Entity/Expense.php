<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'expense')]
class Expense
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $category;
    #[ORM\Column(type: 'guid')]
    public string $store;
    #[ORM\Column(type: 'bigint')]
    public int $amount;
    #[ORM\Column(type: 'text')]
    public string $method;
    #[ORM\Column(type: 'text')]
    public string $attachment;
}
