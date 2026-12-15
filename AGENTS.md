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
