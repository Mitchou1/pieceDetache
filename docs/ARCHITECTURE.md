# Architecture frontend

## Flux

`main.tsx` monte l’application, détient le dépôt, la période et la fenêtre active. Le chargement asynchrone ignore les réponses dépassées. Une vente validée déclenche une nouvelle lecture sur le dépôt de vente pour aujourd’hui.

| Fichier | Responsabilité |
| --- | --- |
| src/Shell.tsx | Navigation, favoris, point de vente et thème |
| src/ui.tsx | Dialogue natif partagé avec animation Motion |
| src/Dashboard.tsx | Indicateurs, priorités, listes et visibilité des widgets |
| src/Chart.tsx | Séries SVG, comparaison et infobulles |
| src/service.ts | Contrat DashboardService, données locales, montants et dates |
| tests/ | Rendu React de production, logique métier et parcours navigateur |

## Remplacement de la simulation

Implémenter les méthodes load et sell de DashboardService dans un adaptateur HTTP. Valider les réponses à la frontière réseau et convertir les identifiants locaux en identifiants stables. Déplacer les exemples de listes, priorités et coefficients du graphique vers des champs typés de Snapshot avant intégration réelle. Les références, seuils, ratios et alertes actuels sont illustratifs. Le calcul de marge à 29 % ne remplace pas une valorisation comptable.

Exiger côté serveur la validation des droits, des prix, des quantités et des écritures atomiques. Ne pas stocker de secrets côté navigateur. Pour les futures suggestions, prévoir une interface de lecture distincte par dépôt avec justificatif, date et niveau de priorité. Conserver la décision d’écriture dans le parcours métier explicite.
