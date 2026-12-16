# Recette commerciale locale

Le 16 décembre 2026, npm test a réussi la compilation TypeScript, le build Vite et 67 tests, dont 6 de phase 1, 29 de phase 2 et 32 de phase 3. npm run portable a produit dist/PartFlow-phase-3.html. Les tests de persistance utilisent un double IndexedDB et les tests de rendu React du HTML statique.

npm run test:browser est bloqué au lancement Chromium par setsockopt EPERM. Le serveur Vite rencontre listen EPERM sur 127.0.0.1 port 5173 dans cet environnement. Le parcours réel, le thème sombre et les largeurs 320 à 1440 px restent à contrôler.

## Parcours manuel sur profil de test

1. Créer un garage avec crédit autorisé, un fournisseur et un article sans stock. Choisir un seul dépôt. Vérifier les offres et un tarif client dans le POS.
2. Réceptionner 20 pièces à 25 TND HT puis facturer l’achat. Contrôler une seule entrée.
3. Deviser 4 pièces à 35 TND HT avec TVA de test de 19 %. Convertir en commande, BL puis facture. Vérifier 166,600 TND TTC. Régler 80 TND et vérifier 86,600 TND dus.
4. Accepter un retour disponible en réduction de dette. Vérifier un avoir de 41,650 TND, un solde de 44,950 TND et 17 pièces. Sur ces seules opérations, attendre 105 TND HT et 30 TND de marge. Le journal doit contenir +20, −4 et +1.
5. Sur un autre article à 20 unités, réserver 6, livrer et facturer 4. Vérifier 16 physiques, 2 réservées et 14 disponibles. Livrer le reliquat et tester le regroupement de BL encore ouverts.
6. Affecter 600 TND sur deux factures de 500 et 300. Vérifier le reliquat de 200. Tester un chèque présenté puis rejeté et contrôler le relevé.
7. Saisir une dépense espèces, compter la caisse et exporter la clôture. Comparer le registre et Rentabilité. Télécharger les registres Excel et tester les trois modèles PDF.
8. Recharger après un ticket POS et une conversion de devis. Contrôler les numéros, les mouvements et le thème sombre. Tester la reprise v1 sur une copie isolée et vérifier que les exemples ne se répètent pas.
