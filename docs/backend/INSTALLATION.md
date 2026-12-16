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
make setup
curl -fsS http://127.0.0.1:8080/api/v1/ready
make test
npm ci
npm test
npm run demo
```

Utiliser un compte autorisé par l’administrateur à accéder à Docker. Si docker info échoue, résoudre cet accès avant setup. Compose v2 est requis. Les images et dépendances nécessitent Internet. La première installation génère backend/composer.lock. Vérifier et versionner ce verrou après résolution. Conserver le fichier .env local et les volumes ensemble. Ne jamais réutiliser ces jetons en production.

Le frontend continue de lire IndexedDB. Pour conserver les données utiliser le profil navigateur, le port et le nom d’hôte habituels.
