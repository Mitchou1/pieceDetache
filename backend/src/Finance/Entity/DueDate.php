<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'due_date')]
#[ORM\Index(name: 'due_date_company_id_entry_idx', columns: ['company_id', 'entry'])]
#[ORM\UniqueConstraint(name: 'due_date_company_id_id_key', columns: ['company_id', 'id'])]
class DueDate
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $entry;
    #[ORM\Column(type: 'date_immutable')]
    public \DateTimeImmutable $due;
    #[ORM\Column(type: 'bigint')]
    public int $amount;
}
