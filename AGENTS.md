# Conventions PartFlow AI

- Lire les fichiers du projet et les changements locaux avant modification. Préserver le travail existant et les données.
- Utiliser les exports Stitch locaux comme référence visuelle et le Master Prompt comme référence métier dès qu’il est disponible. Signaler les hypothèses et les divergences.
- Ne jamais reprendre de données personnelles des captures. Exclure les archives, secrets, clés et fichiers .env de tout commit.
- Conserver TypeScript strict, React fonctionnel, Tailwind et les variables de thème de src/style.css. Réutiliser les éléments de src/ui.tsx. Employer Motion avec prise en compte de la réduction des animations.
- Garder les calculs et accès aux données dans les services. Manipuler les montants en millimes entiers et afficher trois décimales en TND. Utiliser Africa/Tunis.
- Maintenir la navigation clavier, les noms accessibles, les thèmes et les états vides, de chargement et d’erreur. Tester à partir de 320 px.
- Ne pas activer de services IA avancés sans demande. Isoler leurs futures interfaces et conserver une simulation explicite.
- Exécuter npm test et npm run test:browser pour les changements visuels. Documenter tout test bloqué. Tenir à jour la documentation et le journal.
- Vérifier branche, statut, fichiers indexés et destination avant envoi. Faire des commits indépendants par étape. Pousser uniquement vers le dépôt configuré et autorisé après validation. Aucun force push.

## À partir de la phase 2

- La spécification de phase 2 fait foi pour le stock et le POS. Aucun Master Prompt externe n’est requis pour ces modules.
- Préserver les branches et bundles antérieurs. Si .git est masqué, vérifier le dernier bundle et travailler depuis son historique dans un clone isolé. Ne jamais réinitialiser le projet.
- Passer par Repository.commit et StockService pour les variations de stock. Utiliser une commande synchrone sur la copie transactionnelle. Ne pas attendre un appel réseau pendant une transaction IndexedDB.
- Utiliser des UUID, vérifier l’entreprise et le dépôt, enregistrer les montants en millimes. Conserver le coût historique et les mouvements immuables. Documenter toute modification des règles de valorisation.
- Versionner les évolutions IndexedDB et tester la reprise d’une ancienne base. Réserver localStorage aux préférences. Ne jamais réinitialiser une base en réaction à une erreur.
- Conserver les tests historiques. Ajouter des cas de rejet, de rejeu, de concurrence et de rapprochement des quantités. Distinguer tests avec double, rendu statique et navigateur réel.
- Produire la version autonome avec npm run portable après les modifications du frontend. Garder les fichiers dist hors Git. Ne pas inclure de captures personnelles ni de données utilisateur.


## Phase 3

Passer par saveDocument, PaymentAllocationService et acceptReturn dans Repository.commit. Tester chaque conversion sur le journal, le solde et la marge. Garder la mention de démonstration sur les PDF. Vérifier la migration v1 et les trois modèles avant livraison.

## Phase 4A · Fondation backend

Toujours contrôler entreprise, permission et accès magasin côté serveur. Préserver les clés composites, la précision des coûts et les archives locales. Exécuter npm test et make test. Ne jamais versionner les jetons.
