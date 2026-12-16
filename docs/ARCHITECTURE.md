# Architecture frontend

## Parcours d’une commande

1. src/main.tsx initialise LocalRepository et publie l’état et les actions du Workspace par contexte React. Le menu existant et les préférences du shell sont conservés. Le catalogue, la caisse, les mouvements, transferts et inventaires sont chargés à la demande.
2. Les écrans de src/features conservent les saisies en cours dans React. Une validation appelle run avec une fonction synchrone et une clé d’opération. Le verrou de l’interface limite les doubles clics.
3. src/domain/repository.ts ouvre une transaction IndexedDB readwrite, lit l’agrégat de la société, vérifie clé et révision puis applique la commande à une copie. Une exception annule l’écriture. La promesse est résolue après oncomplete. Une révision obsolète exige de recharger les données.
4. Les opérations physiques passent par StockService. sales.ts, operations.ts et files.ts composent le service avec les documents de vente, les transferts, les inventaires et les imports.
5. Après validation, React reçoit le nouvel état. report.ts calcule les indicateurs par dépôt, les périodes commerciales et les séries de six mois. Chart.tsx affiche les montants réels, y compris la comparaison N-1 si disponible. Les soldes et la valeur physique sont courants.

## Responsabilités

| Zone | Responsabilité |
| --- | --- |
| domain/model, finance, catalog, taxonomy | Modèles, validation Zod, taux, prix, attributs |
| domain/stock, sales, operations | Règles métier et traçabilité |
| domain/search, files, report | Recherche, échange de fichiers, agrégation |
| domain/repository, seed | Persistance et première initialisation |
| components, ui, Shell, style.css | Primitives visuelles et navigation |
| print.ts | Impression par document isolé avec contenu texte |
| service.ts | Formats partagés et adaptateur de compatibilité pour les tests historiques |

## Limites de la démo

IndexedDB natif remplace Dexie indisponible dans les dépendances hors ligne. Un enregistrement par société simplifie l’atomicité mais recopie l’historique et les photos à chaque écriture. L’application charge le catalogue complet. Le tableau pagine les lignes, la grille reste intégrale. Le changement d’onglet ne synchronise pas en temps réel. Aucun contrôle d’accès serveur n’est assuré.

La branche applicative ne se connecte à aucun backend métier. Repository expose des commandes locales sous forme de fonctions. L’adaptateur HTTP futur devra les traduire en opérations métier sérialisables comme indiqué dans [le contrat cible](API_CONTRACT.md).


## Phase 3

src/commercial sépare les vues TSX des commandes synchrones et des projections analytics. LocalRepository ouvre partflow-local en version 2 avec migrate. Une transaction companies conserve la valeur précédente sous entreprise-v1-révision et écrit la copie enrichie. Les anciens soldes POS sont repris avec complément d’ouverture si nécessaire. Chaque dépôt reçoit une session initiale à zéro. Le changement de version IndexedDB précède cette transaction. Un ancien client v1 ne pourra plus ouvrir la base. La restauration des archives reste à développer.
