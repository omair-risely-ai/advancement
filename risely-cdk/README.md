# Risely CDK - Multi-Tenant University Infrastructure

AWS CDK TypeScript project for provisioning complete AWS infrastructure for multiple universities (tenants). Each university gets isolated ECS clusters, Lambda functions, and security resources while sharing common infrastructure components like VPC, ALB, RDS, and ElastiCache.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [Resource Details](#resource-details)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)

## Overview

This CDK module creates a **multi-tenant ECS and Lambda infrastructure** where:

**Shared Resources** (imported, not created):
- VPC, Application Load Balancer, RDS, ElastiCache, Route53

**Per-University Resources** (created by this CDK):
- ECS Cluster with Fargate capacity
- ECR Repository for container images
- ECS Task Definition and Service with auto-scaling
- ALB Target Group with host-based routing
- Lambda functions (Image or Zip-based) with ECR repositories
- EventBridge schedules with input payload support
- KMS encryption keys (with rotation)
- SSM Parameter Store parameters
- Secrets Manager secrets
- Route53 DNS records
- Security groups and IAM roles
- **Database Setup** (Custom Resource Lambda that creates PostgreSQL database/user)

## Architecture

```
+-----------------------------------------------------------+
|                    Shared Infrastructure                   |
|  +------+  +-----+  +-----+  +----------+  +----------+   |
|  | VPC  |  | ALB |  | RDS |  |ElastiCache|  | Route53  |   |
|  +------+  +-----+  +-----+  +----------+  +----------+   |
+-----------------------------------------------------------+
                              |
        +---------------------------------------------+
        |       University-Specific Resources         |
        |       (Repeated for each university)        |
        |                                             |
        |  +--------------+    +------------------+   |
        |  | ECS Cluster  |    |  Lambda Funcs    |   |
        |  |   + ECR      |    |    + ECR         |   |
        |  |   + Service  |    |  + Schedules     |   |
        |  +--------------+    +------------------+   |
        |                                             |
        |  +--------------+    +------------------+   |
        |  |  KMS Key     |    |  SSM + Secrets   |   |
        |  +--------------+    +------------------+   |
        |                                             |
        |  +--------------+    +------------------+   |
        |  | DB Setup     |    | DNS Record +     |   |
        |  | (Lambda CR)  |    | ALB Listener     |   |
        |  +--------------+    +------------------+   |
        +---------------------------------------------+
```

## Prerequisites

### Required Software

- **Node.js**: v18.x or later
- **npm**: v8.x or later
- **AWS CLI**: v2.x configured with credentials
- **AWS CDK CLI**: v2.x (`npm install -g aws-cdk`)

### AWS Prerequisites

1. **Existing Infrastructure** (must be created separately):
   - VPC named `risely-{environment}` with private subnets
   - Application Load Balancer with HTTPS listener (port 443)
   - Route53 hosted zone
   - RDS database instance
   - ElastiCache cluster

2. **Bootstrap CDK** in your AWS account/region:
   ```bash
   cdk bootstrap aws://ACCOUNT-ID/REGION
   ```

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Build TypeScript
npm run build

# 3. Create environment context file (see Configuration section)
cp cdk.context.template.json cdk.context.dev.json
# Edit cdk.context.dev.json with your AWS resource IDs

# 4. Update university configuration
# Edit lib/config/universities.ts with your university name

# 5. Preview changes
cdk diff --context environment=dev

# 6. Deploy
cdk deploy --context environment=dev
```

## Configuration

### 1. Environment Context Files

Create separate context files for each environment:

- `cdk.context.dev.json` - Development
- `cdk.context.staging.json` - Staging
- `cdk.context.prod.json` - Production

Required fields:

```json
{
  "environment": "dev",
  "albDnsName": "risely-dev-alb-XXXXXXXXXX.us-west-2.elb.amazonaws.com",
  "albZoneId": "Z1H1FL5HABSF5",
  "albListener443Arn": "arn:aws:elasticloadbalancing:us-west-2:ACCOUNT:listener/app/risely-dev-alb/XXXX/XXXX",
  "route53ZoneId": "ZXXXXXXXXXXXXX",
  "route53ZoneName": "dev.risely.ai",
  "rdsHost": "risely-dev-cluster.cluster-xxx.us-west-2.rds.amazonaws.com",
  "rdsMasterSecretArn": "arn:aws:secretsmanager:us-west-2:ACCOUNT:secret:rds!cluster-xxx"
}
```

### 2. University Configuration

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
      lambdas: [
        // See Lambda Configuration below
      ],
    },
  };
}
```

**Note**: The university name is validated - placeholder names like "sample", "example", or "test" will cause deployment to fail with an error message.

### 3. Lambda Configuration

Lambda functions support two package types with optional scheduling:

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
      scheduleExpression: 'cron(0 12 * * ? *)',  // Daily at 12 PM UTC
      input: { syncType: 'trellis', dryRun: false },  // Passed to Lambda event
    },
    {
      name: 'daily-batch',
      scheduleExpression: 'cron(0 18 * * ? *)',  // Daily at 6 PM UTC
      // No input - Lambda receives standard EventBridge event
    },
  ],
  environmentVars: {
    PROCESSOR_MODE: 'batch',
  },
}
```

**Zip-based Lambda (on-demand):**

```typescript
{
  name: 'report-generator',
  packageType: 'Zip',
  handler: 'index.handler',
  runtime: 'nodejs20.x',
  memorySize: 1024,
  timeout: 300,
}
```

**Simple Schedule (legacy, still supported):**

```typescript
{
  name: 'simple-processor',
  packageType: 'Image',
  scheduleExpression: 'rate(1 hour)',  // Without input payload
}
```

### VPC Auto-Discovery

The stack automatically discovers your VPC by name:

- Development: looks for `risely-dev`
- Staging: looks for `risely-staging`
- Production: looks for `risely-prod`

Override with: `"vpcName": "custom-name"` in context file.

Fallback (if auto-discovery fails):
```json
{
  "vpcId": "vpc-xxxxx",
  "vpcCidrBlock": "10.0.0.0/16",
  "privateSubnetIds": ["subnet-1", "subnet-2"]
}
```

### 4. Automatic Database Setup

When `rdsHost` and `rdsMasterSecretArn` are provided in the context file, a Custom Resource Lambda automatically provisions a PostgreSQL database during stack deployment:

**What it does:**
1. Creates PostgreSQL database: `{university}_{environment}` (e.g., `westmont_dev`)
2. Creates database user with the same name
3. Generates a secure random password (24 characters)
4. Stores credentials in Secrets Manager and SSM Parameter Store

**Credential format:**
- **Secrets Manager**: `{"DATABASE_URL": "postgres://westmont_dev:password@host:5432/westmont_dev"}`
- **SSM Parameter**: `DATABASE_URL=postgres://westmont_dev:password@host:5432/westmont_dev`

**Optional context variables:**

| Variable | Default | Description |
|----------|---------|-------------|
| `enableDatabaseSetup` | `true` | Set to `false` to skip automatic database creation |
| `dropDatabaseOnDelete` | `false` | Set to `true` to DROP database when stack is deleted |

**Important notes:**
- If the database and user already exist, the Lambda skips creation to preserve existing credentials
- The Lambda runs in VPC private subnets and requires RDS security group to allow VPC traffic
- Database setup runs after Secret and SSM Parameter are created (dependency managed automatically)

## Deployment

### Using Make (Recommended)

```bash
make install          # Install dependencies
make build            # Build TypeScript
make diff             # Preview changes
make dev              # Deploy to dev
make staging          # Deploy to staging
make prod             # Deploy to prod (with approval)
make destroy          # Destroy stack
```

### Using CDK Directly

```bash
# Deploy to specific environment
cdk deploy --context environment=dev

# Preview changes
cdk diff --context environment=dev

# Destroy
cdk destroy --context environment=dev
```

### Post-Deployment: Push Container Images

```bash
# Login to ECR
aws ecr get-login-password --region us-west-2 | \
  docker login --username AWS --password-stdin ACCOUNT.dkr.ecr.us-west-2.amazonaws.com

# Push ECS image
docker push ACCOUNT.dkr.ecr.us-west-2.amazonaws.com/westmont-dev-ecr:latest

# Push Lambda image
docker push ACCOUNT.dkr.ecr.us-west-2.amazonaws.com/westmont-dev-data-processor-ecr:latest
```

## Resource Details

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
| Database | `{university}_{env}` (e.g., `westmont_dev`) |
| DB User | `{university}_{env}` (same as database name) |
| DB Setup Lambda | `{university}-{env}-db-setup` |

### ECS Configuration

- **Task Execution Role**: Auto-created with necessary permissions
- **Auto-scaling**: CPU (70%) and Memory (80%) based
- **Deployment**: Rolling updates with circuit breaker
- **Logs**: `/ecs/{university}-{env}-td`

### Lambda Configuration

- **VPC**: Deployed in private subnets
- **Permissions**: Secrets Manager read, KMS encrypt/decrypt
- **Logs**: `/aws/lambda/{university}-{env}-{lambda-name}`
- **Schedules**: EventBridge rules with optional input payloads

### Security

- KMS key rotation enabled
- University-specific encryption keys
- Least-privilege IAM policies
- VPC-deployed Lambda functions

## Testing

This project includes comprehensive automated tests:

```bash
npm test                  # Run all tests
npm run test:watch        # Watch mode
npm run test:coverage     # Coverage report
npm run test:unit         # Unit tests only
npm run test:integration  # Integration tests only
```

**Coverage**: 94%+ statement coverage across all files.

## Troubleshooting

### Placeholder University Name Error

```
PLACEHOLDER UNIVERSITY NAME DETECTED
```

**Solution**: Update `UNIVERSITY_NAME` in `lib/config/universities.ts` to your actual university name.

### VPC Lookup Fails

**Solution**: Ensure VPC is named `risely-{environment}` or provide manual VPC config in context file.

### Listener Rule Priority Conflict

**Solution**: Set explicit `albPriority` in university config or adjust `albPriorityStart`.

### ECS Tasks Not Starting

1. Check CloudWatch Logs: `/ecs/{university}-{env}-td`
2. Verify ECR image exists
3. Check security group allows ALB traffic
4. Verify task execution role permissions

### Lambda Timeout

1. Increase timeout value in config
2. Check VPC configuration (NAT gateway required for internet)
3. Consider increasing memory (more memory = more CPU)

### Database Setup Fails

1. Check CloudWatch Logs: `/aws/lambda/{university}-{env}-db-setup`
2. Verify RDS master secret ARN is correct and accessible
3. Ensure RDS security group allows traffic from VPC
4. Check that the Lambda can reach RDS (VPC subnets, NAT gateway)
5. Verify the master credentials in the secret have CREATE DATABASE permissions

## Project Structure

```
risely-cdk/
├── bin/
│   └── cdk-app.ts                    # CDK app entry point
├── lib/
│   ├── config/
│   │   └── universities.ts           # University configurations
│   ├── constructs/
│   │   └── university-ecs-module.ts  # Main construct (1100+ lines)
│   ├── interfaces/
│   │   └── university-config.ts      # TypeScript interfaces
│   └── main-stack.ts                 # Main CDK stack
├── lambda/
│   └── db-setup/
│       ├── index.py                  # Database setup Lambda handler
│       └── requirements.txt          # Python dependencies (psycopg2)
├── tests/
│   ├── constructs/                   # Unit tests
│   ├── stacks/                       # Stack tests
│   └── integration/                  # Integration tests
├── cdk.context.{env}.json            # Environment configs
├── IMPROVEMENTS.md                   # Technical debt tracker
└── package.json
```

## License

MIT License - see LICENSE file for details.

---

**Note**: This infrastructure provisions AWS resources that incur costs. Always review changes with `cdk diff` before deploying.
