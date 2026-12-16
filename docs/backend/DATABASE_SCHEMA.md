# Schéma PostgreSQL

La migration Version20261217000100 charge schema.sql. Le diagramme Mermaid model.mmd décrit les liens. Les 60 tables utilisent des UUID. Les clés étrangères empêchent les suppressions en cascade. Les dates d’événements utilisent timestamptz et les échéances date. Afficher les périodes en Africa/Tunis.

Les montants sont en millimes bigint. Les coûts unitaires et PAMP sont en dinars numeric(28,7). Les taux sont décimaux. Les références et codes restent textuels. Les stocks disponibles valent physical moins reserved. Transit et quarantaine restent séparés. Les mouvements et audits refusent mise à jour et suppression.

Les documents DV, CC, BL, FA, AV, BC, BR, FF, AF et POS partagent commercial_document. Chaque lien de conversion associe deux lignes et une quantité. Plusieurs sources peuvent alimenter une facture. Les commandes 4B devront verrouiller les sources pour contrôler le reliquat, conserver le coût initial et écarter toute seconde sortie ou entrée sur facture liée.

Les affectations relient crédit et dette. Leurs contrôles SQL de montant positif et d’unicité par opération doivent être complétés en 4B par un contrôle transactionnel du tiers, du sens, des sommes cumulées et des reliquats sous verrou. Les annulations doivent créer des compensations. Ne jamais appliquer automatiquement schema:update ou un diff Doctrine supprimant les contraintes SQL.
