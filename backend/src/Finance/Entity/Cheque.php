<?php
namespace App\Finance\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'cheque')]
class Cheque
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $payment;
    #[ORM\Column(type: 'text')]
    public string $bank;
    #[ORM\Column(type: 'text')]
    public string $ref;
    #[ORM\Column(type: 'text')]
    public string $status;
    #[ORM\Column(type: 'date_immutable')]
    public \DateTimeImmutable $expected;
}
