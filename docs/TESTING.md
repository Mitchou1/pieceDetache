# Vérifications et guide de recette

## Automatisation

- npm test enchaîne TypeScript strict, Vite, six scénarios historiques et 29 tests de domaine, de dépôt simulé et de rendu statique. Le test CSS lit le fichier référencé dans le dernier index généré.
- npm run test:browser lance Playwright avec un contexte Chromium neuf. Les ressources dist sont interceptées sur une origine locale. Le scénario couvre six largeurs, le thème, la recherche, le panier en attente après rechargement, la vente, le ticket, le graphique, les widgets, la création et la réception. Avec CAPTURE=1, les fichiers de capture sont écrits dans /tmp.
- Le double IndexedDB en Node vérifie le contrat de lecture, de reprise et de rejet. Il ne reproduit ni le quota, ni les événements de concurrence réels, ni la durabilité du navigateur. Le rendu React côté serveur ne valide pas la disposition graphique.
- XLSX_TEST=/tmp/exemple.xlsx NODE_ENV=production node tests/business.mjs produit le classeur du test pour vérification externe. Les imports CSV sont testés en Node. Le lecteur XLSX repose sur DOMParser et requiert le navigateur.

## Recette manuelle sur une base de démonstration

| Module | Manipulation et résultat |
| --- | --- |
| Catalogue | Créer TEST-001 à Tunis, 10 unités, achat 20, vente TTC 35,700, TVA 19. Le mouvement INITIAL_STOCK porte 10. Un doublon test001 doit être refusé. Vérifier les vues, les filtres, le tri et le redimensionnement. |
| Attributs | Ajouter une sous-catégorie et un attribut dans Catégories et marques. La fiche de la catégorie affiche cet attribut. Vérifier une référence fournisseur identique chez deux fournisseurs distincts. |
| Réception | Réceptionner 5 unités à 26 sur la fiche. Vérifier 15 unités, PAMP 22 et valeur 330 TND. Réserver 2 unités puis les libérer. Le physique reste à 15. |
| Caisse | Scanner deux fois TEST-001 puis modifier la quantité à 1. F8, recharger et reprendre le panier. F9, espèces 50. La monnaie est 14,300 TND. Contrôler les impressions A4 et 80 mm. |
| Paiements | Essayer une vente à crédit sans client, puis sélectionner un client et valider. Vérifier sa créance. Tester aussi deux règlements sur une vente et une annulation depuis Ventes & facturation. |
| Journal et dashboard | Après la première vente seule, le stock vaut 14 unités, le CA augmente de 35,700 TND, la marge de 8 TND et la valeur physique baisse de 22 TND. Retrouver le mouvement SALE par numéro de ticket. |
| Transferts | Créer un brouillon Tunis vers Ariana pour 4 unités. Passer à Prêt, expédier, réceptionner 2, puis 2. À chaque étape, vérifier la somme physique et transit. |
| Inventaires | À Ariana, sélectionner la référence et le mode aveugle. Enregistrer puis reprendre un brouillon. Une ligne vide bloque la validation. Compter 3 au lieu de 4 avec motif. Après clôture, vérifier le mouvement de −1 et exporter le rapport. |
| Conflit | Enregistrer un brouillon puis vendre le produit avant de reprendre. Recompter les lignes signalées. Dans deux onglets, vérifier qu’une version obsolète est rejetée. |
| Demandes | Rechercher une pièce absente, saisir la demande, ajouter une relance, puis marquer Récupérée. Le chiffre d’affaires ne change pas. |
| Alertes | Fixer le minimum au-dessus du disponible. Vérifier l’alerte critique. Une réservation de tout le disponible crée une rupture de disponibilité. |
| Échanges | Télécharger le modèle Excel, garder la référence au format texte, importer, puis vérifier l’ouverture. Exporter le filtre en CSV et XLSX. Pour une mise à jour, désassocier le stock et ne conserver que les colonnes utiles. |
| Paramètres | Enregistrer un alias par dépôt et le rechercher. Actualiser sur la même origine. Ne tester la réinitialisation que dans un profil de démonstration séparé. |

## Périmètre des fichiers

Le lecteur accepte du CSV UTF-8, des séparateurs virgule ou point-virgule et des classeurs XLSX simples avec première feuille sheet1.xml, chaînes partagées ou intégrées. Les cellules contenant une formule sont rejetées. Conserver les références à zéros initiaux sous forme de texte. Les styles numériques Excel ne sont pas interprétés. La limite locale est de 5 Mo, 2 000 lignes de données et 256 colonnes XLSX. Les images, historiques, attributs et compatibilités ne font pas partie du modèle d’échange réduit.


## Phase 3

npm test intègre tests/commercial.mjs. Voir PHASE_3_TESTING.md pour les contrôles chiffrés et la distinction entre double de persistance et navigateur.
