# Modèles et stockage local

Le fichier src/domain/model.ts définit les entités. Les identifiants sont des UUID. Les numéros de vente et les références commerciales sont des libellés distincts. Chaque entité porte company. La société fictive active est demo-tn. Les dates des événements sont des chaînes ISO UTC, présentées en Africa/Tunis.

| Ensemble | Entités et liens |
| --- | --- |
| Catalogue | Product référence ProductCategory, ProductBrand, ProductReference, ProductCompatibility et ProductImage. Offer associe un Supplier. ProductPriceHistory fige le coût et le TTC. |
| Dépôts | Warehouse et WarehouseLocation décrivent le dépôt, la zone, le rayon, l’étagère et le casier. ProductStock est indexé par dépôt et produit. |
| Traçabilité | StockMovement porte la variation physique et l’opération. StockReservation modifie la disponibilité. StockAlert est calculé depuis le solde. AuditLog mémorise la clé de commande. |
| Transferts | StockTransfer relie deux dépôts. StockTransferItem contient les quantités expédiées et reçues et le coût d’origine. |
| Inventaires | InventorySession contient des InventoryItem avec version de départ, coût, quantité théorique, comptage facultatif et motif. |
| Caisse | Cart et Line précèdent Sale, SaleItem et Payment. Customer porte le solde débiteur. Un identifiant client vide correspond au comptoir anonyme. |
| Demandes | LostDemand contient un produit facultatif, un libellé, le motif, le résultat et les relances. Les demandes ouvertes pour rupture avec besoin non couvert sont signalées à l’approvisionnement. |

## Initialisation et migration

IndexedDB utilise partflow-local, version 1, magasin companies. La toute première lecture sans enregistrement crée le jeu initial. La base existante est relue telle quelle. Les composants gardent les préférences de phase 1. L’ancien favori Produits & Stock est reconnu sous son nouveau nom. Les anciennes ventes étaient uniquement en mémoire, aucune base transactionnelle antérieure n’était disponible à importer.

Une réinitialisation confirmée conserve l’ancien état dans companies sous une clé composée du tenant, du suffixe archive et de la révision. La restauration manuelle de cette archive ne dispose pas encore d’interface. Les archives occupent le même quota navigateur. Toute évolution du schéma doit modifier la version et prévoir une migration testée avant ouverture des nouveaux écrans.


## Phase 3

State.commerce version 2 regroupe documents, rules, entries, allocations, registers, sessions, cash, cheques, expenses et returns. Les tiers existants reçoivent terms. Les lignes référencent source et sourceLine par UUID. Les écritures portent entreprise, dépôt, utilisateur et date. Les soldes ouverts et les tranches d’âge sont calculés.
