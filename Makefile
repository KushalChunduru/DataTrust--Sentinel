# DataTrust Sentinel — Project Makefile
# Run from repo root. Use `make help` to list all targets.

COMPOSE       := docker compose -f infra/docker-compose.yml --env-file infra/.env
PROFILES_CORE := --profile sources
PROFILES_ALL  := --profile sources --profile observability --profile auth

SCALE  ?= 100k
FAULT  ?= nulls
DAYS   ?= 30

SRC_PG_CONN := postgresql+psycopg://src_admin:src_admin_dev@localhost:5433/enterprise_data

.DEFAULT_GOAL := help

##@ Development

.PHONY: up
up: ## Start core + sources profiles
	$(COMPOSE) $(PROFILES_CORE) up -d --build

.PHONY: up-full
up-full: ## Start all profiles (core + sources + observability + auth)
	$(COMPOSE) $(PROFILES_ALL) up -d --build

.PHONY: down
down: ## Stop all services
	$(COMPOSE) $(PROFILES_ALL) down

.PHONY: reset
reset: ## Down + remove volumes + up
	$(COMPOSE) $(PROFILES_ALL) down -v
	$(COMPOSE) $(PROFILES_CORE) up -d --build

.PHONY: logs
logs: ## Tail logs from all running services
	$(COMPOSE) $(PROFILES_ALL) logs -f

.PHONY: ps
ps: ## Show running services
	$(COMPOSE) $(PROFILES_ALL) ps

##@ Data Generation & Fault Injection

.PHONY: seed
seed: ## Generate test data (SCALE=100k by default)
	python -m datagen generate --scale $(SCALE) --seed 42 --target postgres --connection-string "$(SRC_PG_CONN)"

.PHONY: inject
inject: ## Inject faults (FAULT=nulls by default)
	python -m faults inject --fault $(FAULT) --target postgres-src --connection-string "$(SRC_PG_CONN)"

.PHONY: history
history: ## Generate clean history baseline (DAYS=30 by default)
	python -m faults history --days $(DAYS) --target postgres-src --connection-string "$(SRC_PG_CONN)"

.PHONY: demo
demo: ## Full demo chain: up → seed → history → inject
	@echo "==> Starting services..."
	$(MAKE) up
	@echo "==> Waiting for databases to be ready..."
	@sleep 10
	@echo "==> Seeding data..."
	$(MAKE) seed
	@echo "==> Generating history..."
	$(MAKE) history
	@echo "==> Injecting faults..."
	$(MAKE) inject
	@echo "==> Demo complete"

##@ Testing

.PHONY: test
test: ## Run all tests
	pytest tests/ -v

.PHONY: test-unit
test-unit: ## Run unit tests only
	pytest tests/unit/ -v

.PHONY: test-integration
test-integration: ## Run integration tests
	pytest tests/integration/ -v

.PHONY: bench
bench: ## Run benchmarks (placeholder)
	@echo "Benchmarks not yet implemented — coming in a later stage"

.PHONY: eval
eval: ## Run ML model evaluation (placeholder)
	@echo "Model evaluation not yet implemented — coming in a later stage"

##@ Code Quality

.PHONY: lint
lint: ## Run linters (ruff + mypy)
	ruff check .
	mypy .

.PHONY: fmt
fmt: ## Format code with ruff
	ruff format .

##@ Help

.PHONY: help
help: ## Show this help
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make \033[36m<target>\033[0m\n"} \
		/^[a-zA-Z_-]+:.*?##/ { printf "  \033[36m%-18s\033[0m %s\n", $$1, $$2 } \
		/^##@/ { printf "\n\033[1m%s\033[0m\n", substr($$0, 5) }' $(MAKEFILE_LIST)
