/**
 * Configuration for a scheduled EventBridge trigger with optional input
 */
export interface ScheduleConfig {
  /**
   * Name of the schedule (used in resource naming)
   */
  name: string;

  /**
   * Schedule expression (cron or rate)
   * Examples: "cron(0 12 * * ? *)" or "rate(1 hour)"
   */
  scheduleExpression: string;

  /**
   * Optional input payload to pass to the Lambda function
   * This will be passed as the event to the Lambda handler
   */
  input?: Record<string, unknown>;
}

/**
 * Configuration for a Lambda function within a university
 */
export interface LambdaConfig {
  /**
   * Name of the Lambda function (e.g., "data-processor")
   */
  name: string;

  /**
   * Package type for the Lambda function
   * - Image: Uses container image from ECR
   * - Zip: Uses zip file deployment
   */
  packageType: 'Image' | 'Zip';

  /**
   * Memory size in MB
   * @default 2048
   */
  memorySize?: number;

  /**
   * Timeout in seconds
   * @default 900 (15 minutes)
   */
  timeout?: number;

  /**
   * Handler for Zip-based lambdas (e.g., "index.handler")
   * Required for Zip package type
   * @default "index.handler"
   */
  handler?: string;

  /**
   * Runtime for Zip-based lambdas (e.g., "nodejs20.x")
   * Required for Zip package type
   * @default "nodejs20.x"
   */
  runtime?: string;

  /**
   * Environment variables for the Lambda function
   */
  environmentVars?: Record<string, string>;

  /**
   * Optional schedule expression for EventBridge trigger (simple case)
   * Examples: "cron(0 18 * * ? *)" or "rate(1 day)"
   * @deprecated Use `schedules` for more control (input payload support)
   */
  scheduleExpression?: string;

  /**
   * Optional array of schedule configurations with input support
   * Use this when you need multiple schedules or need to pass input to the Lambda
   * Takes precedence over scheduleExpression if both are specified
   */
  schedules?: ScheduleConfig[];
}

/**
 * Configuration for a university tenant
 */
export interface UniversityConfig {
  /**
   * University name (used in resource naming)
   */
  name: string;

  /**
   * DNS name for the university (e.g., "westmont.dev.risely.ai")
   */
  dnsName: string;

  /**
   * ALB listener rule priority
   * If not provided, will be auto-calculated based on university order
   */
  albPriority?: number;

  // ECS Configuration

  /**
   * Memory for ECS task (MB)
   * @default 2048
   */
  memory?: number;

  /**
   * CPU for ECS task (CPU units)
   * @default 1024
   */
  cpu?: number;

  /**
   * Desired number of ECS tasks
   * @default 0
   */
  desiredCount?: number;

  /**
   * Minimum number of ECS tasks for auto-scaling
   * @default 0
   */
  minTaskCount?: number;

  /**
   * Maximum number of ECS tasks for auto-scaling
   * @default 0
   */
  maxTaskCount?: number;

  /**
   * Environment variables for the ECS container
   */
  environmentVars?: Record<string, string>;

  /**
   * Container port
   * @default 3000
   */
  containerPort?: number;

  /**
   * Health check path for ALB target group
   * @default "/"
   */
  healthCheckPath?: string;

  /**
   * Lambda functions for this university
   */
  lambdas?: LambdaConfig[];
}

/**
 * Properties for the UniversityEcsModule construct
 */
export interface UniversityEcsModuleProps {
  /**
   * Environment name (e.g., "dev", "staging", "prod")
   */
  environment: string;

  /**
   * AWS region
   */
  awsRegion: string;

  /**
   * Root account ARN for KMS key policy
   */
  rootAccountArn: string;

  /**
   * University configurations indexed by university name
   */
  universities: Record<string, UniversityConfig>;

  /**
   * Starting priority for ALB listener rules
   * @default 110
   */
  albPriorityStart?: number;

  // Shared Infrastructure References

  /**
   * VPC for ECS tasks and Lambda functions.
   * Pass the VPC looked up via Vpc.fromLookup() to avoid re-importing.
   */
  vpc: import('aws-cdk-lib/aws-ec2').IVpc;

  /**
   * ALB DNS name
   */
  albDnsName: string;

  /**
   * ALB canonical hosted zone ID
   */
  albZoneId: string;

  /**
   * HTTPS listener ARN (port 443)
   */
  albListener443Arn: string;

  /**
   * Route53 hosted zone ID
   */
  route53ZoneId: string;

  /**
   * Route53 hosted zone name (e.g., "risely.ai")
   */
  route53ZoneName: string;

  // Database Setup Configuration

  /**
   * RDS cluster endpoint hostname
   * Required for automatic database setup
   */
  rdsHost?: string;

  /**
   * ARN of the Secrets Manager secret containing RDS master credentials
   * The secret should have 'username' and 'password' keys
   */
  rdsMasterSecretArn?: string;

  /**
   * Whether to enable automatic database setup
   * Creates a database and user per university during deployment
   * @default true if rdsHost and rdsMasterSecretArn are provided
   */
  enableDatabaseSetup?: boolean;

  /**
   * Whether to drop the database when the stack is deleted
   * Use with caution - this will delete all data!
   * @default false
   */
  dropDatabaseOnDelete?: boolean;

  /**
   * ARN of an existing shared KMS key
   * If provided, the db-setup lambda will be granted encrypt/decrypt permissions
   */
  kmsKeyArn?: string;

  /**
   * Additional tags to apply to all resources
   */
  tags?: Record<string, string>;
}

/**
 * Outputs from creating university resources
 */
export interface UniversityResourceOutputs {
  /**
   * ECS cluster ARN
   */
  ecsClusterArn: string;

  /**
   * ECS cluster name
   */
  ecsClusterName: string;

  /**
   * ECR repository URL for ECS
   */
  ecsEcrRepositoryUrl: string;

  /**
   * ECS task definition ARN
   */
  taskDefinitionArn: string;

  /**
   * ECS service name
   */
  ecsServiceName: string;

  /**
   * ALB target group ARN
   */
  targetGroupArn: string;

  /**
   * KMS key ID
   */
  kmsKeyId: string;

  /**
   * KMS key ARN
   */
  kmsKeyArn: string;

  /**
   * SSM parameter name
   */
  ssmParameterName: string;

  /**
   * Secrets Manager secret name
   */
  secretName: string;

  /**
   * Secrets Manager secret ARN
   */
  secretArn: string;

  /**
   * Lambda function outputs
   */
  lambdas: {
    [lambdaName: string]: {
      functionArn: string;
      functionName: string;
      ecrRepositoryUrl?: string; // Only for Image-based lambdas
      securityGroupId: string;
      scheduleRuleNames?: string[]; // Only if schedules are defined
    };
  };

  /**
   * Route53 record name
   */
  route53RecordName: string;

  /**
   * Database name (if database setup is enabled)
   */
  databaseName?: string;

  /**
   * Database user (if database setup is enabled)
   */
  databaseUser?: string;
}
