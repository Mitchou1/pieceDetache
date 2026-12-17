<?php
namespace App\Shared;

use Doctrine\Bundle\DoctrineBundle\Attribute\AsDoctrineListener;
use Doctrine\ORM\Tools\Event\GenerateSchemaEventArgs;
use Doctrine\ORM\Tools\ToolEvents;

// Les entités conservent des UUID scalaires. Décrire les références composées
// dans le schéma cible sans transformer company_id en identifiant ORM multiple.
#[AsDoctrineListener(event: ToolEvents::postGenerateSchema)]
final class TenantSchema
{
    private const REFERENCES = [
        'account_entry' => [
            ['company_id,customer', 'customer', 'company_id,id'],
            ['company_id,supplier', 'supplier', 'company_id,id'],
            ['company_id,document', 'commercial_document', 'company_id,id'],
            ['company_id,reversal', 'account_entry', 'company_id,id'],
        ],
        'audit_log' => [
            ['company_id,actor', 'company_membership', 'company_id,id'],
        ],
        'cash_movement' => [
            ['company_id,session', 'cash_session', 'company_id,id'],
            ['company_id,payment', 'payment', 'company_id,id'],
        ],
        'cash_register' => [
            ['company_id,store', 'store', 'company_id,id'],
        ],
        'cash_session' => [
            ['company_id,register', 'cash_register', 'company_id,id'],
            ['company_id,actor', 'company_membership', 'company_id,id'],
        ],
        'cheque' => [
            ['company_id,payment', 'payment', 'company_id,id'],
        ],
        'commercial_document' => [
            ['company_id,warehouse', 'warehouse', 'company_id,id'],
            ['company_id,actor', 'company_membership', 'company_id,id'],
            ['company_id,customer', 'customer', 'company_id,id'],
            ['company_id,supplier', 'supplier', 'company_id,id'],
        ],
        'commercial_document_line' => [
            ['company_id,document', 'commercial_document', 'company_id,id'],
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'company_membership' => [
            ['member', 'app_user', 'id'],
            ['company_id,role', 'role', 'company_id,id'],
        ],
        'customer_address' => [
            ['company_id,customer', 'customer', 'company_id,id'],
        ],
        'customer_advance' => [
            ['company_id,payment', 'payment', 'company_id,id'],
            ['company_id,customer', 'customer', 'company_id,id'],
        ],
        'customer_price_list' => [
            ['company_id,customer', 'customer', 'company_id,id'],
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'customer_return' => [
            ['company_id,line', 'commercial_document_line', 'company_id,id'],
            ['company_id,credit', 'commercial_document', 'company_id,id'],
        ],
        'customer_vehicle' => [
            ['company_id,customer', 'customer', 'company_id,id'],
        ],
        'document_link' => [
            ['company_id,source_line', 'commercial_document_line', 'company_id,id'],
            ['company_id,target_line', 'commercial_document_line', 'company_id,id'],
        ],
        'due_date' => [
            ['company_id,entry', 'account_entry', 'company_id,id'],
        ],
        'expense' => [
            ['company_id,category', 'expense_category', 'company_id,id'],
            ['company_id,store', 'store', 'company_id,id'],
        ],
        'inventory_item' => [
            ['company_id,session', 'inventory_session', 'company_id,id'],
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'inventory_session' => [
            ['company_id,warehouse', 'warehouse', 'company_id,id'],
        ],
        'lost_demand' => [
            ['company_id,warehouse', 'warehouse', 'company_id,id'],
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'payment' => [
            ['company_id,entry', 'account_entry', 'company_id,id'],
            ['company_id,operation', 'operation', 'company_id,id'],
        ],
        'payment_allocation' => [
            ['company_id,credit', 'account_entry', 'company_id,id'],
            ['company_id,debt', 'account_entry', 'company_id,id'],
            ['company_id,operation', 'operation', 'company_id,id'],
        ],
        'permission' => [
            ['company_id,role', 'role', 'company_id,id'],
        ],
        'product' => [
            ['company_id,category', 'product_category', 'company_id,id'],
            ['company_id,brand', 'product_brand', 'company_id,id'],
        ],
        'product_attribute' => [
            ['company_id,category', 'product_category', 'company_id,id'],
        ],
        'product_attribute_value' => [
            ['company_id,product', 'product', 'company_id,id'],
            ['company_id,attribute', 'product_attribute', 'company_id,id'],
        ],
        'product_barcode' => [
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'product_category' => [
            ['company_id,parent', 'product_category', 'company_id,id'],
        ],
        'product_compatibility' => [
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'product_image' => [
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'product_price' => [
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'product_price_history' => [
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'product_reference' => [
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'product_stock' => [
            ['company_id,product', 'product', 'company_id,id'],
            ['company_id,warehouse', 'warehouse', 'company_id,id'],
            ['company_id,location', 'warehouse_location', 'company_id,id'],
            ['company_id,warehouse,location', 'warehouse_location', 'company_id,warehouse,id'],
        ],
        'product_supplier' => [
            ['company_id,product', 'product', 'company_id,id'],
            ['company_id,supplier', 'supplier', 'company_id,id'],
        ],
        'stock_alert' => [
            ['company_id,stock', 'product_stock', 'company_id,id'],
        ],
        'stock_movement' => [
            ['company_id,stock', 'product_stock', 'company_id,id'],
            ['company_id,operation', 'operation', 'company_id,id'],
            ['company_id,actor', 'company_membership', 'company_id,id'],
            ['company_id,document', 'commercial_document', 'company_id,id'],
        ],
        'stock_reservation' => [
            ['company_id,stock', 'product_stock', 'company_id,id'],
            ['company_id,line', 'commercial_document_line', 'company_id,id'],
        ],
        'stock_transfer' => [
            ['company_id,origin', 'warehouse', 'company_id,id'],
            ['company_id,destination', 'warehouse', 'company_id,id'],
        ],
        'stock_transfer_item' => [
            ['company_id,transfer', 'stock_transfer', 'company_id,id'],
            ['company_id,product', 'product', 'company_id,id'],
        ],
        'subscription' => [
            ['plan', 'subscription_plan', 'id'],
        ],
        'supplier_advance' => [
            ['company_id,payment', 'payment', 'company_id,id'],
            ['company_id,supplier', 'supplier', 'company_id,id'],
        ],
        'supplier_contact' => [
            ['company_id,supplier', 'supplier', 'company_id,id'],
        ],
        'supplier_offer' => [
            ['company_id,link', 'product_supplier', 'company_id,id'],
        ],
        'supplier_return' => [
            ['company_id,line', 'commercial_document_line', 'company_id,id'],
            ['company_id,credit', 'commercial_document', 'company_id,id'],
        ],
        'user_store_access' => [
            ['company_id,membership', 'company_membership', 'company_id,id'],
            ['company_id,store', 'store', 'company_id,id'],
        ],
        'warehouse' => [
            ['company_id,store', 'store', 'company_id,id'],
        ],
        'warehouse_location' => [
            ['company_id,warehouse', 'warehouse', 'company_id,id'],
        ],
    ];

    public function postGenerateSchema(GenerateSchemaEventArgs $event): void
    {
        foreach ($event->getSchema()->getTables() as $table) {
            if (!$table->hasColumn('company_id')) continue;
            // SchemaTool retire les index ordinaires de mêmes colonnes qu'une
            // unicité. Les trois index physiques de la première migration restent gérés.
            $duplicate = match ($table->getName()) {
                'account_entry' => 'reversal',
                'payment' => 'entry',
                'company_membership' => 'member',
                default => null,
            };
            if ($duplicate !== null) {
                $name = $table->getName().'_company_id_'.$duplicate.'_idx';
                if (!$table->hasIndex($name)) $table->addIndex(['company_id', $duplicate], $name);
            }
            $table->addForeignKeyConstraint('company', ['company_id'], ['id']);
            foreach (self::REFERENCES[$table->getName()] ?? [] as [$local, $target, $foreign]) {
                $table->addForeignKeyConstraint($target, explode(',', $local), explode(',', $foreign));
            }
        }
    }
}
