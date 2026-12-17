# Appartenance et cloisonnement

Un jeton de développement identifie un compte global par empreinte SHA-256. X-Company-Id sélectionne une appartenance existante. Le serveur vérifie membre et permission pour chaque lecture métier. Le catalogue et les tiers sont partagés dans l’entreprise. Les magasins, dépôts, stocks et indicateurs sont en plus restreints par user_store_access. Le vendeur A est limité au premier magasin et ne voit pas les fournisseurs. Les autres rôles sans permission sont refusés.

Les clés étrangères (company_id, identifiant) interdisent de lier des données privées de sociétés distinctes. Les référentiels globaux sont company, app_user et subscription_plan. Les lectures libres par identifiant Doctrine sont à proscrire.

RLS reste à activer après séparation du rôle de migration et du rôle applicatif. Le compte postgres de la démo est privilégié. Prévoir un rôle sans BYPASSRLS non propriétaire, FORCE ROW LEVEL SECURITY et des politiques USING et WITH CHECK comparant company_id à une valeur locale de transaction initialisée après vérification de l’appartenance. Sans contexte, refuser les lignes. Tester le recyclage des connexions et le changement d’entreprise. Les identités globales et la résolution initiale des droits nécessitent un chemin dédié.

## Identifiants et refus

Les clés des entreprises historiques proviennent de md5('demo-A') et md5('demo-B') convertis au type uuid par PostgreSQL. Le deuxième identifiant présente des bits de variante que Symfony UID rejette. X-Company-Id impose le format hexadécimal canonique 8-4-4-4-12 compatible avec ces clés. Le contrôle d’appartenance active et les permissions restent obligatoires. Les identifiants produit et filtres gardent leur validation UUID.

L’absence d’authentification donne 401, une syntaxe invalide 400, un périmètre inconnu, inactif ou interdit 403. Un produit hors périmètre donne le même 404 qu’un produit absent. Un filtre explicite de stock sur un dépôt non autorisé donne 403. Sans filtre, seules les lignes accessibles sont visibles. Le détail des erreurs est générique.
