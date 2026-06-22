.PHONY: help install dev stop lint typecheck clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

install: ## Install all dependencies
	cd backend && uv sync
	cd frontend && npm install

dev: ## Run frontend and backend together
	@cd backend && uv run uvicorn app.main:app --reload --port 8000 &>/tmp/backend.log & \
	backend_pid=$$!; \
	cd ../frontend && npm run dev &>/tmp/frontend.log & \
	frontend_pid=$$!; \
	echo "Backend  → http://localhost:8000"; \
	echo "Frontend → http://localhost:5173"; \
	echo "Logs     → /tmp/backend.log /tmp/frontend.log"; \
	echo "PIDs     → backend=$$backend_pid frontend=$$frontend_pid"; \
	echo "Run 'make stop' to kill both"; \
	wait $$backend_pid $$frontend_pid

stop: ## Stop all running dev servers
	@pkill -f "uvicorn app.main:app" 2>/dev/null && echo "Backend stopped" || echo "Backend not running"
	@pkill -f "vite" 2>/dev/null && echo "Frontend stopped" || echo "Frontend not running"

dev-backend: ## Run backend only
	cd backend && uv run uvicorn app.main:app --reload --port 8000

dev-frontend: ## Run frontend only
	cd frontend && npm run dev

lint: ## Run ESLint on frontend
	cd frontend && npx eslint src

typecheck: ## Type-check frontend
	cd frontend && npx tsc --noEmit

clean: ## Remove generated files
	rm -rf backend/.venv backend/uv.lock
	rm -rf frontend/node_modules frontend/dist
