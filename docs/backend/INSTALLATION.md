# Installation Kali Linux

Utiliser le clone contenant le Makefile. Vérifier les paquets disponibles avec apt avant installation. Docker et Compose sont déjà présents sur la machine observée.

```sh
cd ~/Projects/PartFlow-AI/PartFlow-Publish
git status -sb
sudo apt update
sudo apt install docker.io docker-compose make openssl
sudo systemctl enable --now docker
docker compose version
docker info
ss -ltn 'sport = :8081'
# Si un autre service écoute sur 8081, choisir un port libre dans .env.
make setup
make status
base=$(node scripts/api-url.mjs)
curl -fsS "$base/health"
curl -fsS "$base/ready"
make test-api
make test
npm ci
npm test
npm run demo
```

Utiliser un compte autorisé par l’administrateur à accéder à Docker. Si docker info échoue, résoudre cet accès avant setup. Compose v2 est requis. Les images et dépendances nécessitent Internet. La première installation génère backend/composer.lock. Vérifier et versionner ce verrou après résolution. Conserver le fichier .env local et les volumes ensemble. Ne jamais réutiliser ces jetons en production.

Le frontend continue de lire IndexedDB. Pour conserver les données utiliser le profil navigateur, le port et le nom d’hôte habituels.

Avant le premier lancement, sh scripts/setup-backend.sh crée ou complète .env avec PARTFLOW_API_PORT=8081. La commande make -n setup affiche les opérations sans lancer la pile.
