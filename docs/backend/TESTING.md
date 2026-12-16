# Vérification

Exécuter npm test puis make setup et make test. La CI lance deux tâches indépendantes. Le conteneur testdb est distinct de db. bin/test effectue migration, validation des métadonnées, double chargement des fixtures et PHPUnit. Les tests comparent les colonnes réelles aux propriétés ORM, vérifient les routes, les permissions et les rejets SQL. La validation Doctrine utilise --skip-sync car les clés composites et les déclencheurs sont gérés par SQL. La comparaison exhaustive des types et index reste à faire.

Contrôles locaux du 17 décembre 2026. Le SQL brut a été exécuté sur une base PostgreSQL 18.6 vide en mode autonome. Deux chargements avec des marqueurs de jetons non authentifiables ont produit 15 stocks, sans écart avec les mouvements. Les contraintes ont refusé une référence dupliquée, une réservation excessive, une association entre entreprises et la suppression des mouvements.

Le socket Docker est interdit ici. Packagist est inaccessible et le pilote PHP PostgreSQL manque hors Docker. L’exécution Symfony, Doctrine, des requêtes HTTP et de PHPUnit reste à confirmer dans un environnement équipé. Le mode autonome ne vérifie pas la concurrence réelle.

## Contrôles indépendants

Depuis PartFlow-Publish, exécuter `make test-sql` avec PostgreSQL 18 installé et un compte non root. Le script crée un cluster éphémère en mode autonome, sans port réseau. Il vérifie le schéma SQL brut, deux chargements des fixtures, les totaux et quatre refus d’écriture. Il ne touche à aucun volume Docker. Définir PG_BINDIR si les binaires se trouvent ailleurs.

Après `make setup`, utiliser `make test-api` avec Node 24 pour vérifier les 14 routes en HTTP et les refus 400, 401, 403 et 404 sur le jeu de démonstration. Cette commande lit les jetons locaux et cible exclusivement le serveur de développement de la machine. La CI exécute ce contrôle après PHPUnit.

Après initialisation de .env et npm ci, exécuter `sh scripts/check-setup.sh` pour vérifier la conservation des secrets et la cohérence entre Compose, Vite et le client HTTP avec deux ports. Ce contrôle ne démarre aucun conteneur.
