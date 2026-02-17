# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an AWS CDK TypeScript project that provisions **multi-tenant university infrastructure** on AWS. Each university (tenant) gets isolated ECS clusters and Lambda functions while sharing common infrastructure (VPC, ALB, RDS, ElastiCache).

**Important Files**:

- `IMPROVEMENTS.md` - Technical debt and improvement tracker
- `README.md` - Comprehensive project documentation
- `lib/config/universities.ts` - University configuration (change UNIVERSITY_NAME here)

## Build & Development Commands

```bash
npm install                              # Install dependencies
npm run build                            # Build TypeScript
npm run watch                            # Watch mode
npm test                                 # Run all tests
npm run test:coverage                    # Tests with coverage
cdk diff --context environment=dev       # Preview changes
cdk deploy --context environment=dev     # Deploy to dev
cdk deploy --context environment=staging # Deploy to staging
cdk deploy --context environment=prod    # Deploy to prod
```

## CI/CD Pipeline

### GitHub Actions Workflows

The project uses automated CI/CD via GitHub Actions:

| Workflow | File | Trigger | Purpose |
|----------|------|---------|---------|
| Deploy CDK Infrastructure | `deploy-cdk.yml` | Push to dev/staging, PR merge to main, manual | Deploy infrastructure changes |
| Deploy Lambdas | `deploy-lambdas.yml` | Manual, called by other workflows | Deploy Lambda functions |
| Deploy App to ECS | `deploy.yml` | Manual, called by other workflows | Deploy application to ECS |
| Auto Deploy App Dev | `auto_deploy_dev.yml` | Push to dev branch | Auto-deploy app to dev |
| Auto Deploy App Staging | `auto_deploy_staging.yml` | Push to staging branch | Auto-deploy app to staging |
| Auto Deploy Lambda Dev | `auto_deploy_lambda_dev.yml` | Push to dev (lambda changes) | Auto-deploy lambdas to dev |
| Auto Deploy Lambda Staging | `auto_deploy_lambda_staging.yml` | Push to staging (lambda changes) | Auto-deploy lambdas to staging |
| Deploy to Production | `deploy-prod.yml` | PR merge to main, manual | Deploy app + lambdas to prod |

### Deployment Flow

```
Push to dev/staging branch
       │
       ├─── CDK changes (risely-cdk/**)?
       │         │
       │         ├─── Yes ──► CDK deploys first ──► Then App/Lambda deploy
       │         │
       │         └─── No ──► App/Lambda deploy immediately
       │
       └─── Lambda changes (lambda/**)? ──► Lambda deploy workflow

PR merged to main
       │
       └─── Deploy CDK (if changed) ──► Deploy App + All Lambdas to prod
```

### Smart CDK Detection

All deployment workflows check for CDK changes before deploying:
- If CDK changes are detected, app/lambda deployment waits for CDK to complete
- This ensures infrastructure is always deployed before application code
- Prevents deployment failures due to missing resources

### Required GitHub Secrets & Variables

**Secrets:**
- `SLACK_WEBHOOK_URL` - Slack notifications for deployment status

**Repository Variables:**
- `UNIVERSITY_NAME` - University identifier (used in resource naming)

## Adding a New Lambda

Use the automated script from the project root:

```bash
./scripts/add-lambda.sh <lambda-name>
# Example:
./scripts/add-lambda.sh data-sync
```

This script automatically:
1. Creates handler file: `lambda/<name>-handler.ts`
2. Updates workflow matrix in `deploy-lambdas.yml`
3. Updates workflow_dispatch options
4. Adds lambda config to `universities.ts`

### Manual Lambda Configuration

Edit `lib/config/universities.ts`:

**Image-based Lambda with Schedules:**

```typescript
{
  name: 'data-processor',
  packageType: 'Image',
  memorySize: 2048,
  timeout: 900,
  schedules: [
    {
      name: 'trellis-sync',
      scheduleExpression: 'cron(0 12 * * ? *)',
      input: { syncType: 'trellis', dryRun: false },
    },
    {
      name: 'daily-batch',
      scheduleExpression: 'cron(0 18 * * ? *)',
    },
  ],
}
```

**Simple Lambda (no schedule):**

```typescript
{
  name: 'my-lambda',
  packageType: 'Image',
  memorySize: 2048,
  timeout: 900,
}
```

## Architecture

### Multi-Tenant Design

**Shared Infrastructure** (imported, not created by this CDK):
- VPC with private subnets (auto-discovered by name: `risely-{environment}`)
- Application Load Balancer (ALB) with HTTPS listener
- RDS database, ElastiCache cluster, Route53 hosted zone

**Per-University Resources** (created by `UniversityEcsModule`):
- ECS Cluster (Fargate) + ECR Repository
- ECS Task Definition + Service with auto-scaling
- ALB Target Group + Listener Rule (host-based routing)
- Lambda functions (Image or Zip-based) + ECR repositories
- EventBridge schedules with optional input payloads
- KMS key (with rotation) for encryption
- SSM Parameter + Secrets Manager secret
- Route53 A record (alias to ALB)
- Security groups + IAM roles
- Database Setup (Custom Resource Lambda for PostgreSQL database/user creation)

### Key Files

| File | Purpose |
|------|---------|
| `bin/cdk-app.ts` | CDK app entry point |
| `lib/main-stack.ts` | Main stack definition |
| `lib/config/universities.ts` | University configurations |
| `lib/constructs/university-ecs-module.ts` | Core construct (1100+ lines) |
| `lib/interfaces/university-config.ts` | TypeScript interfaces |
| `lambda/db-setup/index.py` | Database Setup Lambda (Python) |

### Resource Naming Convention

| Resource | Pattern |
|----------|---------|
| ECS Cluster | `{university}-{env}-cluster` |
| ECR Repository | `{university}-{env}-ecr` |
| Task Definition | `{university}-{env}-td` |
| Lambda Function | `{university}-{env}-{lambda-name}` |
| Lambda ECR | `{university}-{env}-{lambda-name}-ecr` |
| KMS Key | `alias/{university}-{env}-key` |
| SSM Parameter | `/{university}-{env}-parameters` |
| Secret | `{university}-{env}-lambda-secret` |
| Database | `{university}_{env}` |
| DB User | `{university}_{env}` |
| DB Setup Lambda | `{university}-{env}-db-setup` |

## Configuration

### Adding a New University

Edit `lib/config/universities.ts`:

```typescript
export const UNIVERSITY_NAME = 'westmont';  // Change this!

export function getUniversityConfigs(environment: string) {
  return {
    [UNIVERSITY_NAME]: {
      name: UNIVERSITY_NAME,
      dnsName: `${UNIVERSITY_NAME}.${environment}.risely.ai`,
      memory: 2048,
      cpu: 1024,
      desiredCount: environment === 'prod' ? 1 : 1,
      minTaskCount: environment === 'prod' ? 1 : 0,
      maxTaskCount: environment === 'prod' ? 10 : 2,
      containerPort: 3000,
      healthCheckPath: '/',
      lambdas: [],
    },
  };
}
```

**Note**: Placeholder names like "sample", "example", "test" will fail validation.

### Context Files

Create `cdk.context.{env}.json` for each environment:

```json
{
  "environment": "dev",
  "albDnsName": "risely-dev-alb-XXX.us-west-2.elb.amazonaws.com",
  "albZoneId": "Z1H1FL5HABSF5",
  "albListener443Arn": "arn:aws:elasticloadbalancing:...",
  "route53ZoneId": "ZXXXXXXXXXXXXX",
  "route53ZoneName": "dev.risely.ai",
  "rdsHost": "risely-dev-cluster.cluster-xxx.us-west-2.rds.amazonaws.com",
  "rdsMasterSecretArn": "arn:aws:secretsmanager:us-west-2:ACCOUNT:secret:rds!cluster-xxx"
}
```

### Automatic Database Setup

When `rdsHost` and `rdsMasterSecretArn` are provided, a Custom Resource Lambda automatically:

1. Creates PostgreSQL database: `{university}_{environment}` (e.g., `westmont_dev`)
2. Creates database user with same name
3. Generates secure password
4. Stores `DATABASE_URL` in Secrets Manager and SSM Parameter

**Credentials stored as:**
- **Secret**: `{"DATABASE_URL": "postgres://westmont_dev:password@host:5432/westmont_dev"}`
- **SSM Parameter**: `DATABASE_URL=postgres://westmont_dev:password@host:5432/westmont_dev`

**Optional context variables:**

| Variable | Default | Purpose |
|----------|---------|---------|
| `enableDatabaseSetup` | `true` | Set to `false` to skip DB creation |
| `dropDatabaseOnDelete` | `false` | Set to `true` to DROP database on stack delete |

**Note**: If database already exists, Lambda skips creation to preserve existing credentials.

### VPC Auto-Discovery

The stack looks for VPC named `risely-{environment}`. Override with `"vpcName": "custom"` in context.

## Testing

```bash
npm test                  # Run all tests (70+ tests)
npm run test:watch        # Watch mode
npm run test:coverage     # Coverage report (94%+)
npm run test:unit         # Unit tests only
npm run test:integration  # Integration tests only
```

## Manual Deployment

```bash
# 1. Build
npm run build

# 2. Preview changes
cdk diff --context environment=dev

# 3. Deploy
cdk deploy --context environment=dev

# 4. Push container images (after deployment)
aws ecr get-login-password --region us-west-2 | \
  docker login --username AWS --password-stdin ACCOUNT.dkr.ecr.us-west-2.amazonaws.com
docker push ACCOUNT.dkr.ecr.us-west-2.amazonaws.com/westmont-dev-ecr:latest
```

## AWS Authentication

Use the scripts in the project root `scripts/` directory:

```bash
./scripts/dev-aws.sh           # Login with Developer permissions
./scripts/administrator-aws.sh # Login with Administrator permissions
./scripts/aws-rds.sh           # Connect to RDS via SSM port forwarding
```

## Troubleshooting

### Placeholder University Name Error

Update `UNIVERSITY_NAME` in `lib/config/universities.ts`.

### VPC Lookup Fails

Ensure VPC is named `risely-{environment}` or provide manual config in context file.

### ECS Tasks Not Starting

1. Check CloudWatch Logs: `/ecs/{university}-{env}-td`
2. Verify ECR image exists
3. Check security group rules
4. Verify task execution role

### CDK Deployment Fails in CI/CD

1. Check if `UNIVERSITY_NAME` variable is set in GitHub repository settings
2. Verify AWS IAM role `Github-Action` has required permissions
3. Check CloudFormation events in AWS Console

## AWS CLI Commands

```bash
# Get VPC ID
aws ec2 describe-vpcs --filters "Name=tag:Name,Values=risely-dev" \
  --query 'Vpcs[0].VpcId' --output text

# Get ALB info
aws elbv2 describe-load-balancers --names risely-dev-alb \
  --query 'LoadBalancers[0].[DNSName,CanonicalHostedZoneId]' --output text

# Get ALB Listener ARN
aws elbv2 describe-listeners \
  --load-balancer-arn arn:aws:elasticloadbalancing:... \
  --query 'Listeners[?Port==`443`].ListenerArn' --output text

# Get Route53 Zone ID
aws route53 list-hosted-zones \
  --query 'HostedZones[?Name==`dev.risely.ai.`].Id' --output text
```
