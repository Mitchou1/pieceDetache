<?php
namespace App\Identity\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'user_store_access')]
#[ORM\UniqueConstraint(name: 'user_store_access_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'user_store_access_company_id_membership_idx', columns: ['company_id', 'membership'])]
#[ORM\UniqueConstraint(name: 'user_store_access_company_id_membership_store_key', columns: ['company_id', 'membership', 'store'])]
#[ORM\Index(name: 'user_store_access_company_id_store_idx', columns: ['company_id', 'store'])]
class UserStoreAccess
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $membership;
    #[ORM\Column(type: 'guid')]
    public string $store;
}
