# Monolithe modulaire

Le noyau Symfony 7.4 cible PHP 8.4. Shared centralise les routes, la validation des paramètres et les erreurs. Identity résout le jeton. Reporting construit des projections DBAL explicites. Les entités Doctrine conservent les identifiants de relation scalaires. PostgreSQL impose les clés étrangères composites. Les dépendances définies dans composer.json restent à résoudre avec Packagist.

Organization porte les boutiques et dépôts. Catalog décrit les articles privés et garde la source des compatibilités. Un futur catalogue sous licence aura ses propres identifiants sans prix ni stock marchand. Inventory détient le journal. Sales et Purchasing partagent les documents. Finance porte les comptes. Aucun transport Messenger ni processus asynchrone requis pour les lectures.

La phase 4B devra prendre une transaction unique par commande, réserver la clé d’opération par entreprise, comparer son empreinte en cas de rejeu, verrouiller les lignes dans un ordre déterministe et enregistrer résultat, journal et audit ensemble. StockLocks exige une transaction active. DocumentNumbers réserve le compteur de l’année commerciale par insertion ou incrément atomique. Ne pas appeler ces services depuis une route GET.
