<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'customer_return')]
class CustomerReturn
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $line;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $credit = null;
    #[ORM\Column(type: 'integer')]
    public int $quantity;
    #[ORM\Column(type: 'text')]
    public string $destination;
    #[ORM\Column(type: 'text')]
    public string $reason;
}
