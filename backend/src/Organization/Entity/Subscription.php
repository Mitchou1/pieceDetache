<?php
namespace App\Organization\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'subscription')]
#[ORM\UniqueConstraint(name: 'subscription_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'subscription_company_id_plan_idx', columns: ['company_id', 'plan'])]
class Subscription
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $plan;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $expires;
}
