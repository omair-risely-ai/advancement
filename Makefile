.PHONY: help setup dev build start lint clean aws-dev-login aws-admin-login aws-rds install-aws-cli add-lambda cdk-dev cdk-staging cdk-prod cdk-diff

# Default target
help:
	@echo ""
	@echo "╔══════════════════════════════════════════════════════════════════╗"
	@echo "║                    Risely Development Commands                    ║"
	@echo "╚══════════════════════════════════════════════════════════════════╝"
	@echo ""
	@echo "📦 Setup & Development:"
	@echo "  make setup            - First-time setup (install deps, create .env.local)"
	@echo "  make install          - Install dependencies"
	@echo "  make dev              - Start development server (http://localhost:3000)"
	@echo "  make build            - Build for production"
	@echo "  make start            - Start production server"
	@echo "  make lint             - Run ESLint"
	@echo "  make clean            - Clean build artifacts"
	@echo ""
	@echo "🔐 AWS Authentication:"
	@echo "  make aws-dev-login    - Login to AWS SSO (Developer permissions)"
	@echo "  make aws-admin-login  - Login to AWS SSO (Administrator permissions)"
	@echo "  make aws-rds          - Connect to RDS via SSM port forwarding"
	@echo "  make install-aws-cli  - Install AWS CLI v2 and Session Manager plugin"
	@echo ""
	@echo "🔧 Lambda Management:"
	@echo "  make add-lambda NAME=<name>  - Add a new Lambda function"
	@echo "    Example: make add-lambda NAME=data-sync"
	@echo ""
	@echo "☁️  CDK Deployment (from risely-cdk/):"
	@echo "  make cdk-diff         - Show CDK diff for dev environment"
	@echo "  make cdk-dev          - Deploy CDK to dev environment"
	@echo "  make cdk-staging      - Deploy CDK to staging environment"
	@echo "  make cdk-prod         - Deploy CDK to prod environment"
	@echo ""

# First-time setup
setup:
	@echo "🚀 Setting up Risely development environment..."
	@echo ""
	@test -f .env.local || (test -f .env.example && cp .env.example .env.local && echo "✅ Created .env.local from .env.example" || echo "⚠️  No .env.example found, please create .env.local manually")
	@echo ""
	@echo "📦 Installing dependencies..."
	npm install
	@echo ""
	@echo "📦 Installing lambda dependencies..."
	cd lambda && npm install
	@echo ""
	@echo "📦 Installing CDK dependencies..."
	cd risely-cdk && npm install
	@echo ""
	@echo "✅ Setup complete!"
	@echo ""
	@echo "📍 Next Steps:"
	@echo "  1. Configure .env.local with your API keys"
	@echo "  2. Run 'make dev' to start the development server"
	@echo "  3. Visit http://localhost:3000"
	@echo ""

# Install dependencies
install:
	npm install

# Start development server
dev:
	npm run dev

# Build for production
build:
	npm run build

# Start production server
start:
	npm run start

# Run linter
lint:
	npm run lint

# Clean build artifacts
clean:
	rm -rf .next
	rm -rf node_modules/.cache

# ============================================
# AWS Authentication
# ============================================

# Login to AWS SSO with Developer permissions
aws-dev-login:
	@echo "🔐 Logging in to AWS SSO (Developer permissions)..."
	./scripts/dev-aws.sh

# Login to AWS SSO with Administrator permissions
aws-admin-login:
	@echo "🔐 Logging in to AWS SSO (Administrator permissions)..."
	./scripts/administrator-aws.sh

# Connect to RDS via SSM port forwarding
aws-rds:
	@echo "🔗 Connecting to RDS..."
	./scripts/aws-rds.sh

# Install AWS CLI v2 and Session Manager plugin
install-aws-cli:
	@echo "📥 Installing AWS CLI v2 and Session Manager plugin..."
	sudo ./scripts/install-aws-cli.sh

# ============================================
# Lambda Management
# ============================================

# Add a new Lambda function
add-lambda:
ifndef NAME
	@echo "❌ Error: NAME is required"
	@echo "Usage: make add-lambda NAME=<lambda-name>"
	@echo "Example: make add-lambda NAME=data-sync"
	@exit 1
endif
	@echo "➕ Adding new Lambda: $(NAME)"
	./scripts/add-lambda.sh $(NAME)

# ============================================
# CDK Deployment
# ============================================

# Show CDK diff for dev environment
cdk-diff:
	@echo "📊 Showing CDK diff for dev environment..."
	cd risely-cdk && npm run build && cdk diff --context environment=dev

# Deploy CDK to dev environment
cdk-dev:
	@echo "🚀 Deploying CDK to dev environment..."
	cd risely-cdk && npm run build && cdk deploy --context environment=dev

# Deploy CDK to staging environment
cdk-staging:
	@echo "🚀 Deploying CDK to staging environment..."
	cd risely-cdk && npm run build && cdk deploy --context environment=staging

# Deploy CDK to prod environment
cdk-prod:
	@echo "🚀 Deploying CDK to prod environment..."
	@echo "⚠️  Deploying to PRODUCTION - approval required"
	cd risely-cdk && npm run build && cdk deploy --context environment=prod --require-approval broadening
