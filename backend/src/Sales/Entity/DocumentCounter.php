<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'document_counter')]
#[ORM\UniqueConstraint(name: 'document_counter_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\UniqueConstraint(name: 'document_counter_company_id_kind_period_key', columns: ['company_id', 'kind', 'period'])]
class DocumentCounter
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'text')]
    public string $kind;
    #[ORM\Column(type: 'text')]
    public string $period;
    #[ORM\Column(type: 'bigint')]
    public int $last_number;
}
