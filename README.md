# PartFlow AI · Phase 3

Gestion locale de pièces automobiles, de stocks multi-dépôts et de vente au comptoir. React 19, TypeScript strict, Vite, Tailwind CSS 4, Motion, Zod et IndexedDB natif. Les ventes, règlements et tickets sont des démonstrations. Aucun service bancaire, backend Symfony ni modèle IA n’est connecté.

## Démarrage

Depuis la racine, sous Linux avec Node 24 et npm.

```sh
npm ci
npm run demo
```

Le serveur ouvre http://127.0.0.1:5173 dans le navigateur. Garder le même profil, le même hôte et le même port pour retrouver les données. Éviter la navigation privée. IndexedDB et un contexte sécurisé, par exemple l’adresse de boucle locale, sont nécessaires.

- `npm run dev` ouvre le serveur Vite sans imposer le port de la démo.
- `npm test` vérifie TypeScript, génère la production et exécute les tests hors navigateur.
- `npm run test:browser` utilise Chromium via Playwright. Définir CHROMIUM si le binaire diffère de /usr/bin/chromium.
- `npm run build` génère dist/index.html et ses ressources. `npm run preview` sert la production.
- `npm run portable` génère dist/PartFlow-phase-3.html sans ressources externes. Certains navigateurs limitent le stockage des fichiers locaux. Préférer le serveur pour tester les actualisations. L’ancien PartFlow.html correspond à la phase 1.

## Premier essai

1. Dans **Produits et stock**, créer un produit TEST-001, renseigner la désignation, l’achat HT 20, le TTC 35,700 et le dépôt Tunis. Ajouter 10 unités et un casier.
2. Rechercher TEST001 et ouvrir la fiche. Réceptionner 5 unités à 26 avec un motif. Contrôler le PAMP de 22 TND.
3. Cliquer sur **Vendre**, choisir **Paiement**, **Montant exact**, puis valider. Imprimer le ticket de démonstration. Après une vente d’une unité, il en reste 14.
4. Vérifier le journal, le tableau de bord et les ventes après actualisation. Continuer avec les [scénarios complets](docs/TESTING.md).

## Conservation

La première ouverture initialise 500 produits, 15 catégories, 20 marques, 3 dépôts, 20 fournisseurs, 50 clients, plus de 1 000 mouvements, 180 ventes et 60 demandes. Les identités sont fictives. L’initialisation ne remplace jamais un enregistrement existant. Les paniers en attente et les inventaires enregistrés sont conservés. Les modifications de formulaire non enregistrées et un panier actif non mis en attente ne sont pas garantis après rechargement.

Les paramètres permettent une réinitialisation explicite avec archivage local. Effacer les données du navigateur supprime aussi les archives. Les exports produits et inventaires ne sont pas une sauvegarde exhaustive. Aucune donnée réelle sensible ne doit être saisie.

## Documentation

[Architecture](docs/ARCHITECTURE.md) · [Design](docs/DESIGN_SYSTEM.md) · [Données](docs/DATA_MODELS.md) · [Stock](docs/INVENTORY_RULES.md) · [Caisse](docs/POS_WORKFLOW.md) · [API cible](docs/API_CONTRACT.md) · [Tests](docs/TESTING.md) · [Suite](ROADMAP.md)


## Gestion commerciale locale

Depuis **Clients & garages**, créer un garage puis un devis. Convertir le devis en commande, livrer et facturer depuis **Documents clients**. Ouvrir la facture pour un règlement partiel ou un retour. Utiliser **Achats** pour les réceptions et **Rentabilité** pour rapprocher les montants.

La première lecture migre la base v1 vers v2. Fermer les autres onglets avant la mise à jour. Les nouveaux exemples commerciaux sont réservés aux bases neuves ou réinitialisées volontairement. Les documents restent des simulations sans certification fiscale.

[Parcours](docs/COMMERCIAL_WORKFLOWS.md) · [Facturation](docs/INVOICING_RULES.md) · [Paiements](docs/PAYMENT_RULES.md) · [Trésorerie](docs/CASH_MANAGEMENT.md) · [Retours](docs/RETURNS_RULES.md) · [Calculs](docs/FINANCIAL_CALCULATIONS.md) · [Recette](docs/PHASE_3_TESTING.md)

## Phase 4A · Fondation backend

Le frontend conserve IndexedDB. Pour préparer Symfony et PostgreSQL, suivre [Installation Kali](docs/backend/INSTALLATION.md), [API](docs/backend/API_REFERENCE.md) et [Tests](docs/backend/TESTING.md).

Phase 4A.1 · API locale sur http://127.0.0.1:8081/api/v1 par défaut. Régler PARTFLOW_API_PORT dans .env et consulter [le guide Kali](docs/backend/INSTALLATION.md).
