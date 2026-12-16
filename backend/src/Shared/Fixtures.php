<?php
namespace App\Shared;
use Doctrine\DBAL\Connection;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;

#[AsCommand(name:'app:fixtures')]
final class Fixtures extends Command
{
    public function __construct(private Connection $db) { parent::__construct(); }
    protected function execute(InputInterface $input,OutputInterface $output): int
    {
        if (!in_array(getenv('APP_ENV'),['dev','test'],true)) throw new \LogicException('Environnement interdit');
        $sql=file_get_contents(__DIR__.'/../../fixtures/demo.sql');
        foreach (['OWNER','SELLER','SECOND'] as $key) {
            $token=getenv($key.'_TOKEN');
            if (!$token || strlen($token)<32) throw new \LogicException('Jeton manquant');
            $sql=str_replace('__'.$key.'__',hash('sha256',$token),$sql);
        }
        $this->db->executeStatement($sql);
        return Command::SUCCESS;
    }
}
