# Schéma PostgreSQL

La migration Version20261217000100 charge schema.sql. Le diagramme Mermaid model.mmd décrit les liens. Les 60 tables utilisent des UUID. Les clés étrangères empêchent les suppressions en cascade. Les dates d’événements utilisent timestamptz et les échéances date. Afficher les périodes en Africa/Tunis.

Les montants sont en millimes bigint. Les coûts unitaires et PAMP sont en dinars numeric(28,7). Les taux sont décimaux. Les références et codes restent textuels. Les stocks disponibles valent physical moins reserved. Transit et quarantaine restent séparés. Les mouvements et audits refusent mise à jour et suppression.

Les documents DV, CC, BL, FA, AV, BC, BR, FF, AF et POS partagent commercial_document. Chaque lien de conversion associe deux lignes et une quantité. Plusieurs sources peuvent alimenter une facture. Les commandes 4B devront verrouiller les sources pour contrôler le reliquat, conserver le coût initial et écarter toute seconde sortie ou entrée sur facture liée.

Les affectations relient crédit et dette. Leurs contrôles SQL de montant positif et d’unicité par opération doivent être complétés en 4B par un contrôle transactionnel du tiers, du sens, des sommes cumulées et des reliquats sous verrou. Les annulations doivent créer des compensations. Ne jamais appliquer automatiquement schema:update ou un diff Doctrine supprimant les contraintes SQL.

## Synchronisation 4A.3

Le [relevé du comparateur](SCHEMA_DIFF_4A3.csv) liste les 425 différences reproduites sur la première migration avec le comparateur ORM et le catalogue PostgreSQL 18. Les propositions de suppression n’ont pas été appliquées.

| Nombre | Origine et traitement |
|---:|---|
| 60 | Les valeurs par défaut now() de created_at sont déclarées dans les attributs ORM. |
| 140 | Les propriétés UUID scalaires ne génèrent pas de relations. TenantSchema décrit les références simples et composites dans le schéma cible au moyen de postGenerateSchema. |
| 167 | Les index PostgreSQL et les contraintes uniques manquaient au mapping. Les attributs reprennent leurs noms, colonnes et prédicats. Le listener conserve trois index ordinaires que SchemaTool élimine en présence d’une unicité équivalente. |
| 58 | Index implicites construits par DBAL lors de la lecture des clés étrangères. Le schéma cible suit les mêmes règles. |

Le relevé initial couvre les 60 tables métier. Les 393 noms de colonnes, types et nullabilités concordaient, y compris UUID, bigint, numeric(28,7), date, timestamptz(0) et jsonb. Aucune séquence métier. La table technique doctrine_migration_versions reste sous la gestion des migrations.

### Version20261217000200

Les adhésions existantes reçoivent active=true. Une désactivation doit retirer immédiatement le périmètre et masquer la société dans companies. La migration ne change aucun UUID.

L’introspection PostgreSQL de DBAL joint pg_attribute sur indkey. Elle ne récupère pas la partie expression de l’ancien index mixte product_ref. Elle représentait donc à tort une unicité sur company_id seul. Le nouvel index unique utilise deux expressions, la conversion canonique de l’UUID en texte et la normalisation inchangée de la référence. PostgreSQL le gère intégralement. Sa création précède le retrait de l’ancien index dans la même transaction. Un index ordinaire complémentaire couvre company_id et ref. Prévoir le verrouillage de la table pendant la construction des index sur un grand catalogue.

Les tests SQL contrôlent l’unicité normalisée, la même référence dans deux sociétés, les 21 CHECK, les 140 clés étrangères, les déclencheurs d’historique et le refus des relations interentreprises. Les contraintes et déclencheurs ne doivent pas être reconstruits à partir du seul ORM. Utiliser les migrations. Une restauration automatique de l’ancien schéma réactiverait les adhésions suspendues, la migration est donc irréversible.
