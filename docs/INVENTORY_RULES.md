# Règles de stock

## Quantités et documents

Le couple dépôt et produit détermine le solde. Disponible = physique − réservé. Les quantités sont entières. Le moteur refuse une sortie au-delà du disponible, y compris une correction qui consommerait le réservé. Une réservation ne crée aucune sortie physique. La libération est contrôlée par son identifiant.

Chaque mouvement conserve société, produit, dépôt, type, quantité signée, avant, après, coût, date UTC, utilisateur, document, motif et opération. Les corrections ajoutent des lignes. Un article peut être archivé et réactivé. La valorisation physique inclut les produits archivés encore présents. Les alertes portent sur les actifs. Une disponibilité nulle est une rupture, une disponibilité positive inférieure ou égale au plus élevé du minimum et du stock de sécurité est critique.

## Coûts

Les prix sont stockés en millimes entiers. Le PAMP conserve 10 000 subdivisions par millime. Le calcul intermédiaire de pondération utilise BigInt avec arrondi au plus proche. La valorisation affichée additionne les montants arrondis par produit et dépôt.

- Ouverture au coût de revient HT, après remise fournisseur et frais.
- Réception au coût saisi. PAMP = (quantité antérieure × PAMP antérieur + quantité reçue × coût reçu) / quantité finale. Dix unités à 20 et cinq à 26 donnent 15 unités, 330 TND et un PAMP de 22 TND.
- Vente, perte et casse au PAMP sans changement du coût moyen. Une ligne de vente conserve le coût applicable. Un retour client ou une annulation réintègre ce coût dans la pondération du stock restant.
- Retour fournisseur sans réception identifiée au PAMP. Si une réception est choisie, retrait de son coût d’origine, contrôle du reliquat retournable et recalcul du coût résiduel. Le moteur refuse une valeur résiduelle négative.
- Ajustement au PAMP courant. Une ouverture à zéro conserve le coût de référence. Le comptage non renseigné reste nul au sens informatique, distinct d’un comptage de zéro unité.

## Transferts et inventaires

L’expédition sort les pièces au coût source figé. Les réceptions ajoutent seulement les unités confirmées au coût de départ dans le PAMP destination. Le reliquat est en transit. La valeur physique de la page d’accueil exclut le transit. Pour rapprocher les quantités, additionner les soldes physiques et les reliquats en transit. Un reliquat physiquement revenu peut être réintégré à la source après confirmation et motif. Aucune réception en excès.

Un inventaire conserve la version et la quantité au démarrage. Tout mouvement ultérieur invalide la ligne concernée, même si le solde final est identique. Il faut recompter. Un motif est requis pour tout écart. La clôture et les ajustements sont atomiques.

## Import

Une quantité peut ouvrir une nouvelle référence. L’import interdit toute modification de stock d’une fiche existante. Désassocier la colonne de stock pour les mises à jour et passer par le journal métier pour une correction justifiée. Les lignes invalides sont rejetées séparément, les lignes validées sont enregistrées ensemble.


## Phase 3

La livraison consomme la réservation et sort la quantité livrée. La réception valorise la quantité acceptée avec frais. Les factures liées conservent les mouvements des documents sources. Voir INVOICING_RULES.md pour les écarts.
