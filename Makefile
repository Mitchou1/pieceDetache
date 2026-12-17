.PHONY: setup up down migrate fixtures test logs status
setup:
	sh scripts/setup-backend.sh
	docker compose --profile test config -q
	docker compose build api
	docker compose run --rm --no-deps --user "$$(id -u):$$(id -g)" -e COMPOSER_HOME=/tmp/composer api composer install --no-interaction
	$(MAKE) up migrate fixtures
up:
	docker compose up -d --wait
down:
	docker compose --profile test --profile cache down
migrate:
	docker compose exec -T api php bin/console cache:clear
	docker compose exec -T api php bin/console doctrine:migrations:migrate -n
fixtures:
	docker compose exec -T api php bin/console app:fixtures
test:
	docker compose --profile test up -d --wait testdb
	docker compose run --rm --no-deps -e APP_ENV=test api sh -ec 'export DATABASE_URL="postgresql://postgres:$$POSTGRES_PASSWORD@testdb/partflow?serverVersion=18"; sh bin/test'
logs:
	docker compose logs -f
status:
	docker compose --profile test ps

.PHONY: test-sql
test-sql:
	sh scripts/test-postgres.sh

.PHONY: test-api
test-api:
	node scripts/check-api.mjs
