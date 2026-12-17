<?php
namespace App\Identity\Entity;
use Doctrine\ORM\Mapping as ORM;
#[ORM\Entity, ORM\Table(name: 'app_user')]
#[ORM\UniqueConstraint(name: 'app_user_email_key', columns: ['email'])]
#[ORM\UniqueConstraint(name: 'app_user_token_hash_key', columns: ['token_hash'])]
class User
{
    #[ORM\Id]
    #[ORM\Column(type: 'guid')]
    public string $id;
    #[ORM\Column(type: 'datetimetz_immutable', options: ['default' => 'now()'])]
    public \DateTimeImmutable $created_at;
    #[ORM\Column(type: 'text')]
    public string $email;
    #[ORM\Column(type: 'text')]
    public string $token_hash;
}
