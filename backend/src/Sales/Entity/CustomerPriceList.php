<?php
namespace App\Sales\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'customer_price_list')]
class CustomerPriceList
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable')]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'guid')]
    public string $company_id;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $customer = null;
    #[ORM\Column(type: 'guid', nullable: true)]
    public ?string $product = null;
    #[ORM\Column(type: 'json', options: ['jsonb'=>true])]
    public array $rules;
}
