<?php
namespace App\Identity\Service;
use Doctrine\DBAL\Connection;
use Symfony\Component\Security\Http\AccessToken\AccessTokenHandlerInterface;
use Symfony\Component\Security\Http\Authenticator\Passport\Badge\UserBadge;
use Symfony\Component\Security\Core\User\InMemoryUser;
use Symfony\Component\Security\Core\Exception\BadCredentialsException;

final class Tokens implements AccessTokenHandlerInterface
{
    public function __construct(private Connection $db) {}
    public function getUserBadgeFrom(string $accessToken): UserBadge
    {
        $id=$this->db->fetchOne('SELECT id FROM app_user WHERE token_hash=?',[hash('sha256',$accessToken)]);
        if (!$id) throw new BadCredentialsException();
        return new UserBadge($id,static fn()=>new InMemoryUser($id,null,['ROLE_USER']));
    }
}
