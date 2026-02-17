import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as kms from 'aws-cdk-lib/aws-kms';
import { Construct } from 'constructs';
import { UniversityEcsModule } from './constructs/university-ecs-module';
import { getUniversityConfigs } from './config/universities';

/**
 * Validates that a context value is not a placeholder
 * @param key - The context key being validated
 * @param value - The context value to validate
 * @throws Error if value appears to be a placeholder
 */
function validateContextValue(key: string, value: string): void {
  if (value.includes('xxxxx') || value.includes('XXXX') || value.startsWith('Z1234')) {
    throw new Error(
      `Context value '${key}' appears to be a placeholder: '${value}'\n` +
        `Please update cdk.context.{environment}.json or cdk.json with the actual value.\n` +
        `Run AWS CLI commands to get real values (see CLAUDE.md for instructions).`
    );
  }
}

/**
 * Main CDK Stack for Risely Multi-Tenant University Infrastructure
 *
 * This stack provisions isolated ECS and Lambda resources for multiple universities
 * while leveraging shared infrastructure components.
 */
export class RiselyCdkStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Example configuration - VPC and subnets will be automatically discovered
    // based on environment name (risely-dev, risely-staging, risely-prod)

    const environment = this.node.tryGetContext('environment') || 'dev';
    const awsRegion = props?.env?.region || 'us-west-2';
    const accountId = props?.env?.account || cdk.Aws.ACCOUNT_ID;

    // Automatically lookup VPC by name based on environment
    // VPC name format: risely-{environment} (e.g., risely-dev, risely-staging, risely-prod)
    // Using Vpc.fromLookup() to get full VPC details including subnets with route tables
    const vpcName = this.node.tryGetContext('vpcName') || `risely-${environment}`;

    const vpc = ec2.Vpc.fromLookup(this, 'Vpc', {
      vpcName: vpcName,
    });

    // These would typically be imported from existing infrastructure
    // You can override these via context in cdk.json
    const albDnsName =
      this.node.tryGetContext('albDnsName') || 'alb-xxxxx.us-east-1.elb.amazonaws.com';
    const albZoneId = this.node.tryGetContext('albZoneId') || 'Z35SXDOTRQ7X7K';
    const albListener443Arn =
      this.node.tryGetContext('albListener443Arn') ||
      `arn:aws:elasticloadbalancing:${awsRegion}:${accountId}:listener/app/my-alb/xxxxx/xxxxx`;
    const route53ZoneId = this.node.tryGetContext('route53ZoneId') || 'Z1234567890ABC';
    const route53ZoneName = this.node.tryGetContext('route53ZoneName') || 'risely.ai';

    // Validate that no placeholder values are being used
    validateContextValue('albDnsName', albDnsName);
    validateContextValue('albZoneId', albZoneId);
    validateContextValue('albListener443Arn', albListener443Arn);
    validateContextValue('route53ZoneId', route53ZoneId);

    const sharedInfrastructure = {
      vpc,
      albDnsName,
      albZoneId,
      albListener443Arn,
      route53ZoneId,
      route53ZoneName,
    };

    // RDS configuration for automatic database setup (optional)
    // If provided, a database and user will be created for each university
    const rdsHost = this.node.tryGetContext('rdsHost');
    const rdsMasterSecretArn = this.node.tryGetContext('rdsMasterSecretArn');
    const enableDatabaseSetup = this.node.tryGetContext('enableDatabaseSetup') !== false;
    const dropDatabaseOnDelete = this.node.tryGetContext('dropDatabaseOnDelete') === true;
    const kmsKeyArn = this.node.tryGetContext('kmsKeyArn');

    // Create the University ECS Module
    const universityModule = new UniversityEcsModule(this, 'UniversityEcsModule', {
      environment: environment,
      awsRegion: awsRegion,
      rootAccountArn: `arn:aws:iam::${accountId}:root`,

      // University configurations (loaded from lib/config/universities.ts)
      universities: getUniversityConfigs(environment),

      // Shared infrastructure references
      ...sharedInfrastructure,

      // RDS configuration for automatic database setup
      rdsHost,
      rdsMasterSecretArn,
      enableDatabaseSetup,
      dropDatabaseOnDelete,
      kmsKeyArn,

      // Global tags
      tags: {
        Environment: environment,
        ManagedBy: 'CDK',
        Project: 'Risely',
      },
    });

    // Export outputs for reference by other stacks or external systems
    Object.entries(universityModule.universityOutputs).forEach(([universityKey, outputs]) => {
      new cdk.CfnOutput(this, `${universityKey}-EcsClusterArn`, {
        value: outputs.ecsClusterArn,
        description: `ECS Cluster ARN for ${universityKey}`,
        exportName: `${id}-${universityKey}-EcsClusterArn`,
      });

      new cdk.CfnOutput(this, `${universityKey}-EcrRepositoryUrl`, {
        value: outputs.ecsEcrRepositoryUrl,
        description: `ECR Repository URL for ${universityKey}`,
        exportName: `${id}-${universityKey}-EcrRepositoryUrl`,
      });

      new cdk.CfnOutput(this, `${universityKey}-KmsKeyId`, {
        value: outputs.kmsKeyId,
        description: `KMS Key ID for ${universityKey}`,
        exportName: `${id}-${universityKey}-KmsKeyId`,
      });

      // Only export secret ARN if it exists (when lambdas are configured)
      if (outputs.secretArn) {
        new cdk.CfnOutput(this, `${universityKey}-SecretArn`, {
          value: outputs.secretArn,
          description: `Secrets Manager Secret ARN for ${universityKey}`,
          exportName: `${id}-${universityKey}-SecretArn`,
        });
      }

      // Export database name if database setup was enabled
      if (outputs.databaseName) {
        new cdk.CfnOutput(this, `${universityKey}-DatabaseName`, {
          value: outputs.databaseName,
          description: `Database name for ${universityKey}`,
          exportName: `${id}-${universityKey}-DatabaseName`,
        });
      }

      // Export Lambda function outputs
      Object.entries(outputs.lambdas).forEach(([lambdaName, lambdaOutputs]) => {
        new cdk.CfnOutput(this, `${universityKey}-${lambdaName}-FunctionArn`, {
          value: lambdaOutputs.functionArn,
          description: `Lambda Function ARN for ${universityKey}-${lambdaName}`,
          exportName: `${id}-${universityKey}-${lambdaName}-FunctionArn`,
        });

        if (lambdaOutputs.ecrRepositoryUrl) {
          new cdk.CfnOutput(this, `${universityKey}-${lambdaName}-EcrUrl`, {
            value: lambdaOutputs.ecrRepositoryUrl,
            description: `ECR Repository URL for ${universityKey}-${lambdaName}`,
            exportName: `${id}-${universityKey}-${lambdaName}-EcrUrl`,
          });
        }
      });
    });
  }
}
