<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'expense')]
#[ORM\Index(name: 'expense_company_id_category_idx', columns: ['company_id', 'category'])]
#[ORM\UniqueConstraint(name: 'expense_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'expense_company_id_store_idx', columns: ['company_id', 'store'])]
class Expense
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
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
