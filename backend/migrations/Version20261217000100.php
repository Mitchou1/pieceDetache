<?php
namespace DoctrineMigrations;
use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;
final class Version20261217000100 extends AbstractMigration
{
    public function up(Schema $schema): void
    {
        $this->abortIf(!$this->connection->getDatabasePlatform() instanceof \Doctrine\DBAL\Platforms\PostgreSQLPlatform);
        foreach (preg_split('/;\s*$/m', file_get_contents(__DIR__.'/schema.sql')) as $sql) {
            if (trim($sql)!=='') $this->addSql($sql);
        }
    }
    public function down(Schema $schema): void { $this->throwIrreversibleMigrationException(); }
}
