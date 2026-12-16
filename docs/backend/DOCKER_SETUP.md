# Services de développement

Le serveur PHP intégré sert uniquement le développement sur 127.0.0.1:8081. Mailpit utilise 127.0.0.1:8025. Les bases PostgreSQL 18 db et testdb utilisent chacune leur volume et le réseau privé, sans publication de port. Redis est facultatif via docker compose --profile cache up -d redis.

Équivalents des cibles Make depuis la racine du clone.

```sh
sh scripts/setup-backend.sh
docker compose build api
docker compose run --rm --no-deps --user "$(id -u):$(id -g)" -e COMPOSER_HOME=/tmp/composer api composer install --no-interaction
docker compose up -d --wait
docker compose exec -T api php bin/console doctrine:migrations:migrate -n
docker compose exec -T api php bin/console app:fixtures
docker compose --profile test up -d --wait testdb
docker compose run --rm --no-deps -e APP_ENV=test api sh -ec 'export DATABASE_URL="postgresql://postgres:$POSTGRES_PASSWORD@testdb/partflow?serverVersion=18"; sh bin/test'
docker compose --profile test ps
docker compose logs -f
docker compose --profile test --profile cache down
```

Dans l’ordre, make setup prépare et lance up, migrate et fixtures. make test utilise testdb. make status, make logs et make down contrôlent les services. Aucun nettoyage de volume automatique. Un fichier .env préexistant reste intact. Dans ce cas vérifier les cinq secrets du modèle, avec des valeurs aléatoires hexadécimales indépendantes.

Le port publié suit PARTFLOW_API_PORT dans .env, par défaut 8081. Le shell peut le surcharger. Garder le port 8080 pour Jenkins. Le conteneur et sa sonde utilisent toujours 8000. Le script ajoute uniquement le port manquant aux installations existantes. Il conserve les jetons, les mots de passe et tout port déjà configuré. Les fixtures ignorent les entreprises de démonstration existantes.
