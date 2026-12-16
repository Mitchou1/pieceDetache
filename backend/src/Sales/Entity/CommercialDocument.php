<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'commercial_document')]
class CommercialDocument
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'text')]
    public string $kind;
    #[ORM\Column(type: 'text')]
    public string $number;
    #[ORM\Column(type: 'text')]
    public string $status;
    #[ORM\Column(type: 'guid')]
    public string $warehouse;
    #[ORM\Column(type: 'guid')]
    public string $actor;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $customer = null;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $supplier = null;
    #[ORM\Column(type: 'bigint')]
    public int $net;
    #[ORM\Column(type: 'bigint')]
    public int $total;
    #[ORM\Column(type: 'date_immutable', nullable: true)]
    public ?\DateTimeImmutable $due = null;
    #[ORM\Column(type: 'json', options: ['jsonb'=>true])]
    public array $details;
}
