.PHONY: help install dev start test test-watch lint clean docker-build docker-run docker-stop docker-clean logs

help:
	@echo "Reqline Parser API - Available Commands:"
	@echo ""
	@echo "Setup & Installation:"
	@echo "  install     - Install dependencies"
	@echo "  setup       - Complete project setup (install + env)"
	@echo ""
	@echo "Development:"
	@echo "  dev         - Start development server with nodemon"
	@echo "  start       - Start production server"
	@echo "  logs        - Show application logs"
	@echo ""
	@echo "Testing:"
	@echo "  test        - Run all tests"
	@echo "  test-watch  - Run tests in watch mode"
	@echo "  test-coverage - Run tests with coverage"
	@echo ""
	@echo "Code Quality:"
	@echo "  lint        - Run ESLint"
	@echo "  lint-fix    - Run ESLint with auto-fix"
	@echo "  format      - Format code with Prettier"
	@echo "  format-check - Check code formatting"
	@echo "  code-quality - Run both lint and format"
	@echo ""
	@echo "Docker:"
	@echo "  docker-build - Build Docker image"
	@echo "  docker-run   - Run Docker container"
	@echo "  docker-stop  - Stop Docker container"
	@echo "  docker-clean - Remove Docker container and image"
	@echo ""
	@echo "Maintenance:"
	@echo "  clean       - Clean node_modules and logs"
	@echo "  reset       - Complete reset (clean + reinstall)"
	@echo ""

install:
	@echo "Installing dependencies..."
	npm install

setup: install
	@echo "Setting up environment..."
	@if [ ! -f .env ]; then \
		echo "Creating .env file from .env.example..."; \
		cp .env.example .env 2>/dev/null || echo "No .env.example found, creating empty .env"; \
		echo "PORT=3000" > .env; \
		echo "LOG_LEVEL=info" >> .env; \
		echo "NODE_ENV=development" >> .env; \
	fi
	@echo "Setup complete! You can now run 'make dev' to start development."

dev:
	@echo "Starting development server..."
	npm run dev

start:
	@echo "Starting production server..."
	npm start

logs:
	@echo "Showing application logs..."
	@if [ -f logs/app.log ]; then \
		tail -f logs/app.log; \
	else \
		echo "No log file found. Run the application first."; \
	fi

test:
	@echo "Running tests..."
	npm test

test-watch:
	@echo "Running tests in watch mode..."
	npm run test:watch 2>/dev/null || npm test -- --watch

test-coverage:
	@echo "Running tests with coverage..."
	npm run test:coverage 2>/dev/null || npm test -- --coverage

lint:
	@echo "Running linter..."
	npm run lint

lint-fix:
	@echo "Running linter with auto-fix..."
	npm run lint:fix

format:
	@echo "Formatting code..."
	npm run format

format-check:
	@echo "Checking code formatting..."
	npm run format:check

code-quality: lint format
	@echo "Code quality checks completed!"

# Docker Commands
docker-build:
	@echo "Building Docker image..."
	docker build -t reqline-parser-app .

docker-run:
	@echo "Running Docker container..."
	docker run -d --name reqline-parser-container -p 3000:3000 reqline-parser-app
	@echo "Container started! Access at http://localhost:3000"

docker-stop:
	@echo "Stopping Docker container..."
	docker stop reqline-parser-container 2>/dev/null || echo "Container not running"

docker-clean: docker-stop
	@echo "Removing Docker container and image..."
	docker rm reqline-parser-container 2>/dev/null || echo "Container not found"
	docker rmi reqline-parser-app 2>/dev/null || echo "Image not found"

clean:
	@echo "Cleaning project..."
	rm -rf node_modules
	rm -rf logs
	rm -rf coverage
	rm -rf .nyc_output
	rm -f .env
	@echo "Clean complete!"

reset: clean install
	@echo "Reset complete! Project has been cleaned and dependencies reinstalled."

quick-test:
	@echo "Quick test run..."
	npm test -- --verbose

quick-dev:
	@echo "Quick development start..."
	npm run dev

health:
	@echo "Checking project health..."
	@echo "✓ Node.js version: $(shell node --version)"
	@echo "✓ NPM version: $(shell npm --version)"
	@echo "✓ Package.json exists: $(shell test -f package.json && echo "✓" || echo "✗")"
	@echo "✓ Dependencies installed: $(shell test -d node_modules && echo "✓" || echo "✗")"
	@echo "✓ .env file exists: $(shell test -f .env && echo "✓" || echo "✗")"
	@echo "✓ Docker available: $(shell command -v docker >/dev/null 2>&1 && echo "✓" || echo "✗")"

prod-build:
	@echo "Building for production..."
	npm ci --only=production
	@echo "Production build complete!"

prod-start:
	@echo "Starting production server..."
	NODE_ENV=production npm start

logs-clear:
	@echo "Clearing logs..."
	rm -rf logs/* 2>/dev/null || echo "No logs to clear"

env-check:
	@echo "Checking environment variables..."
	@if [ -f .env ]; then \
		echo "Environment file exists:"; \
		cat .env | grep -v '^#' | grep -v '^$$' || echo "No variables set"; \
	else \
		echo "No .env file found"; \
	fi

git-clean:
	@echo "Cleaning git repository..."
	git clean -fd
	git reset --hard HEAD

docs:
	@echo "Generating documentation..."
	@if [ -f README.md ]; then \
		echo "README.md exists ✓"; \
	else \
		echo "README.md missing ✗"; \
	fi

all: setup test
	@echo "Complete setup and test run finished!"

dev-setup: setup dev
	@echo "Development environment ready!"

.DEFAULT_GOAL := help 