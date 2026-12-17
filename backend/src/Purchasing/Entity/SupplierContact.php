<?php
namespace App\Purchasing\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'supplier_contact')]
#[ORM\UniqueConstraint(name: 'supplier_contact_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'supplier_contact_company_id_supplier_idx', columns: ['company_id', 'supplier'])]
class SupplierContact
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $supplier;
    #[ORM\Column(type: 'text')]
    public string $name;
    #[ORM\Column(type: 'text')]
    public string $phone;
}
