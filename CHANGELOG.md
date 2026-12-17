# Journal des changements

## 0.2.0 · 15/12/2026 · Stock et caisse locale

- Catalogue multi-dépôts, fiches, photos locales, attributs, recherche et préférences.
- PAMP, mouvements, réservations, retours, inventaires et transferts avec reliquats.
- Paniers en attente, règlements mixtes, ventes à crédit et tickets de démonstration.
- Dashboard relié au journal, alertes et suivi des demandes.
- Base IndexedDB version 1 initialisée une seule fois, contrôle de révision et archivage avant réinitialisation.
- Assistant d’import et exports CSV/XLSX, impression et paquet HTML autonome.
- Conservation des six scénarios historiques, adaptation des libellés de marge et de créances, ajout de 29 tests. Playwright reste à valider sur une machine compatible.

## 0.1.0 · 15/12/2026 · Démonstration locale

- Initialisation de React, TypeScript, Tailwind, Motion et Vite.
- Navigation carbone, en-tête adaptatif, recherche, favoris et thème persistant.
- Tableau de bord avec quatre indicateurs, trois modes graphiques, comparaison N-1, suggestions simulées et six listes.
- Service local de ventes, tests métier, rendu statique et scénario Playwright.
- Aucun service IA, paiement réel ou stockage distant.


## Phase 3 · Démonstration commerciale

Tiers et tarifs, documents liés, achats, encours, chèques, sessions, dépenses et retours. Relevés avec part comptant POS, rapports Excel et PDF jsPDF. Migration IndexedDB v2. Ajout de 32 tests hors navigateur et extension du scénario Playwright.

## Phase 4A · Fondation backend

Ajout du noyau Symfony, de la migration PostgreSQL, de Compose, des lectures multi-entreprises, du contrôle des exports et de la CI.

Contrôles 4A complémentaires dans le clone restauré avec make test-sql et make test-api.

Phase 4A.1 · Port API configurable, proxy Vite et contrôles HTTP alignés. Les installations existantes conservent leurs secrets.

## Phase 4A.3

Synchronisation Doctrine complète et migration corrective Version20261217000200. Validation des identifiants PostgreSQL existants, gestion des adhésions inactives et contrôle des dépôts. Tests de cloisonnement et contrôle SQL sur installation neuve et mise à niveau.
