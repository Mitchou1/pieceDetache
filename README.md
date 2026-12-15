# PartFlow AI

Interface de démonstration pour un magasin de pièces automobiles en Tunisie. React 19, TypeScript strict, Tailwind CSS 4, Motion et Vite.

## Démarrage

Depuis la racine, avec Node 24 et npm sous Linux ou macOS.

```sh
npm ci
npm run dev
```

Utiliser l’adresse affichée par Vite. Aucun secret ni serveur métier requis. Les polices Google sont facultatives et disposent de polices de repli.

## Essai

1. Sélectionner un dépôt et une période. Les indicateurs commerciaux suivent la période. Le stock est courant et le graphique couvre toujours six mois.
2. Utiliser Ctrl K ou Cmd K puis chercher PF-932.
3. Ouvrir « Nouvelle vente », saisir deux filtres puis valider. Le total de 57,000 TND apparaît dans les ventes du jour.
4. Choisir le mode graphique, activer N-1, épingler une rubrique et personnaliser les widgets.

Les ventes restent en mémoire jusqu’au rechargement. Le navigateur conserve le thème, les favoris et les widgets. Les alertes et les listes illustratives ne constituent pas une comptabilité. Certains modules du menu affichent un aperçu ou une indication de disponibilité future.

## Vérifications

- `npm test` compile le projet et vérifie les calculs, le rendu React et le CSS de production.
- `npm run test:browser` lance le parcours Playwright avec Chromium. Définir `CHROMIUM` si le binaire diffère de `/usr/bin/chromium`.
- `npm run build` produit dist/. Utiliser `npm run preview` pour servir ce dossier.

Voir [l’architecture](docs/ARCHITECTURE.md), [la charte](docs/DESIGN_SYSTEM.md) et [la feuille de route](ROADMAP.md).
