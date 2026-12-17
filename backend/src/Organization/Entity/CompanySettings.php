<?php
namespace App\Organization\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'company_settings')]
#[ORM\UniqueConstraint(name: 'company_settings_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\UniqueConstraint(name: 'company_settings_company_id_key', columns: ['company_id'])]
class CompanySettings
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'text')]
    public string $currency;
    #[ORM\Column(type: 'text')]
    public string $timezone;
}
