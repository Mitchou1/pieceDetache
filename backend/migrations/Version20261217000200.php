<?php
namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20261217000200 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Active memberships and tenant-scoped normalized references';
    }

    public function up(Schema $schema): void
    {
        // PostgreSQL applies the replacement index before retiring its predecessor.
        foreach (file(__DIR__.'/tenant-scope.sql', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $statement) {
            $this->addSql($statement);
        }
    }

    public function down(Schema $schema): void
    {
        // A downgrade could reactivate disabled memberships.
        $this->throwIrreversibleMigrationException();
    }
}
