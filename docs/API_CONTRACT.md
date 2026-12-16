# Contrat cible · Symfony et PostgreSQL

Proposition d’interface pour la phase suivante. Aucune route ci-dessous n’est active. Le frontend actuel reste entièrement local pour les données métier.

## Conventions

Préfixe /api/v1/companies/{companyId}. L’identité authentifiée côté serveur fixe les sociétés et dépôts accessibles. Ignorer tout identifiant d’utilisateur ou de société non autorisé fourni dans le corps. Les identifiants sont des UUID, les horodatages sont en UTC ISO 8601, la devise est TND. Tous les prix entiers sont en millimes. Pour le PAMP, stocker les subdivisions entières ou un NUMERIC avec précision équivalente. Les quantités de cette version sont entières.

| Verbe et chemin relatif | Effet attendu |
| --- | --- |
| GET /products?q=&warehouseId=&cursor=&limit= | Produits, statuts, prix et pagination stable |
| POST /products, PATCH /products/{id} | Validation des références, fiche, attributs, archivage, éventuelle ouverture atomique à la création |
| GET /categories, GET /brands, GET /customers, GET /suppliers | Référentiels filtrés par entreprise |
| GET /stocks, GET /stock-movements | Soldes et historique filtrable, sans modification directe |
| POST /receipts, POST /adjustments, POST /reservations | Réception, correction motivée et réservation |
| POST /sales | Validation atomique du panier et des règlements |
| POST /sales/{id}/returns, POST /sales/{id}/reverse | Compensation au coût de vente |
| POST /transfers, POST /transfers/{id}/dispatch, POST /transfers/{id}/receive | Expédition puis réception totale ou partielle |
| POST /inventories, PATCH /inventories/{id}, POST /inventories/{id}/close | Brouillon, comptage et validation avec versions |
| POST /demands, POST /demands/{id}/follow-ups | Demande et suivi |
| POST /imports/preview, POST /imports/{id}/confirm | Analyse, contrôle et rapport de lot |
| GET /dashboard?warehouseId=&from=&to= | Agrégats nets et alertes |

## Exemple de commande de vente

Envoyer une clé Idempotency-Key UUID par commande. La même clé et la même charge renvoient le résultat mémorisé. Si le contenu diffère, renvoyer HTTP 409. Le serveur recalcule les montants, le tarif minimum, la TVA et le PAMP. Aucun champ de carte bancaire n’est prévu.

```json
{
  "warehouseId": "fdcd3b97-fd9a-44a6-8a6a-d718e901c2d5",
  "customerId": null,
  "discountBasisPoints": 0,
  "items": [
    {
      "productId": "3222dd17-965f-4175-930c-26bed9c2c78b",
      "quantity": 2,
      "unitTtcMillimes": 28500,
      "discountBasisPoints": 0,
      "stockVersion": 12
    }
  ],
  "payments": [{"method": "CASH", "amountMillimes": 57000}]
}
```

Succès HTTP 201 avec identifiant, numéro, totaux, lignes valorisées, règlements et versions des soldes. Erreurs structurées contenant code, message, champs et identifiant de corrélation. Prévoir 403 pour droits insuffisants, 409 pour concurrence ou disponibilité, 422 pour validation métier.

Dans PostgreSQL, imposer les unicités par société pour la référence normalisée, le code-barres non vide et la clé d’opération. La référence fournisseur inclut le fournisseur dans la contrainte. Verrouiller les soldes dans un ordre stable, vérifier la révision et enregistrer documents, paiements, journal et audit dans une transaction. Ne transmettre ni fonctions JavaScript ni l’agrégat local entier. Remplacer les callbacks Repository par des commandes sérialisables dans un adaptateur HTTP dédié.


## Phase 3

Contrat proposé pour Symfony et PostgreSQL, sans serveur livré. Utiliser /v1/companies/{company}/ avec contrôle des droits et du dépôt côté serveur. Envoyer Idempotency-Key et If-Match par commande. Les montants sont des entiers en millimes, les dates civiles suivent Africa/Tunis.

| Méthode | Ressource | Opération |
|---|---|---|
| GET | accounts/{party}/statement | Lignes paginées et soldes |
| POST | documents/{id}/validate | Vérifier sources, reliquats et disponibilité |
| POST | payments | Tiers, mode, montant et affectations par dette |
| POST | returns | Facture, ligne, quantité, motif et destination |
| POST | sessions/{id}/close | Compter par coupure et enregistrer le motif |
| POST | cheques/{id}/transition | Contrôler le statut et compenser si nécessaire |

Verrouiller soldes, lignes sources et stock dans une transaction avec journal. Unicité par entreprise de la clé de commande et du numéro par type. Rejouer la réponse initiale à contenu égal. Retourner 409 en cas de conflit, 422 pour une règle violée, 403 hors périmètre. Renvoyer les identifiants et la nouvelle révision.
