# Préparation 4C

Depuis la console du navigateur sur la démo Vite habituelle, charger le module de lecture seule. Ne jamais partager le résultat ou le placer dans Git.

```js
const migration = await import('/scripts/indexeddb-export.mjs')
const archive = await migration.snapshot()
console.log(migration.preview(archive))
```

L’enveloppe JSON partflow/1 contient version, revision et state du magasin companies, clé demo-tn, base partflow-local v1 ou v2. Pour un fichier exporté hors dépôt, exécuter node scripts/check-export.mjs /chemin/prive/export.json. La prévisualisation vérifie les identifiants principaux, références, chaînes de mouvements, soldes de stock et totaux de lignes. Les erreurs bloquent le contrôle. Aucun import serveur en 4A.

| Source | Cible |
|---|---|
| company, sites | Company puis rattachement explicite Store et Warehouse |
| products, offers | Product, ProductSupplier, SupplierOffer |
| stock, moves | ProductStock et StockMovement |
| transfers, reservations | StockTransfer, StockTransferItem et StockReservation |
| sales, payments | Document POS, Payment et AccountEntry |
| commerce.documents | CommercialDocument, lignes et DocumentLink |
| commerce.entries, allocations | AccountEntry et PaymentAllocation |

Préserver les UUID valides et conserver un registre de correspondance pour les identifiants locaux. Diviser le coût moyen local par 10 000 000 pour obtenir les dinars à sept décimales. Garder les totaux en millimes. En 4C, figer la révision, calculer une empreinte du lot, charger en staging, rapprocher paiements, créances, retours et quantités par dépôt. Reprendre par identifiant de lot et ligne validée. Conserver IndexedDB et le rapport avant toute bascule.
