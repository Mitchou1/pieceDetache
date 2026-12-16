# API de lecture

Contrat OpenAPI 3.1 dans openapi.json. Toutes les routes utilisent GET sous /api/v1. health indique la vie du processus et ready vérifie la lecture du schéma. Ces deux routes sont publiques. me et companies exigent un jeton. Les autres routes exigent aussi X-Company-Id.

Depuis le clone et après make setup, utiliser les variables générées localement dans un terminal privé.

```sh
base=$(node scripts/api-url.mjs)
token=$(sed -n 's/^OWNER_TOKEN=//p' .env)
company=$(curl -fsS -H "Authorization: Bearer $token" "$base/companies" | python3 -c 'import json,sys; print(json.load(sys.stdin)["data"][0]["id"])')
curl -fsS -H "Authorization: Bearer $token" -H "X-Company-Id: $company" "$base/products?q=001&limit=10"
unset token
```

Collections disponibles sous stores, warehouses, products, categories, brands, customers, suppliers et stocks. Utiliser page, limit de 1 à 100, q et sort asc ou desc. Filtrer products par category et stocks par warehouse. products/{id} renvoie le détail public autorisé. dashboard/summary affiche les références, unités disponibles et ruptures du périmètre.

Réponses sous data ou error avec status et message. Les erreurs 400, 401, 403, 404 et 503 désignent paramètres invalides, authentification requise, accès interdit, objet absent et indisponibilité. Les jetons SELLER_TOKEN et SECOND_TOKEN permettent de vérifier le cloisonnement.

En développement, la cible par défaut est http://127.0.0.1:8081/api/v1. Vite relaie les requêtes relatives à /api/v1 sans exposer les secrets à React. Le frontend conserve IndexedDB. Le contrat OpenAPI utilise le même chemin relatif. Relancer Vite et make up après un changement de port.
