<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'document_link')]
#[ORM\UniqueConstraint(name: 'document_link_company_id_id_key', columns: ['company_id', 'id'])]
#[ORM\Index(name: 'document_link_company_id_source_line_idx', columns: ['company_id', 'source_line'])]
#[ORM\UniqueConstraint(name: 'document_link_company_id_source_line_target_line_key', columns: ['company_id', 'source_line', 'target_line'])]
#[ORM\Index(name: 'document_link_company_id_target_line_idx', columns: ['company_id', 'target_line'])]
class DocumentLink
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid')]
    public string $source_line;
    #[ORM\Column(type: 'guid')]
    public string $target_line;
    #[ORM\Column(type: 'integer')]
    public int $quantity;
}
