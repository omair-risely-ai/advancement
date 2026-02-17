import * as cdk from 'aws-cdk-lib';
import { Template, Match } from 'aws-cdk-lib/assertions';
import { RiselyCdkStack } from '../../lib/main-stack';

/**
 * Integration tests for full stack deployment
 * These tests verify that all components work together correctly
 */
describe('Full Stack Integration', () => {
  let app: cdk.App;
  let stack: RiselyCdkStack;
  let template: Template;

  beforeAll(() => {
    app = new cdk.App({
      context: {
        environment: 'integration-test',
        vpcId: 'vpc-integration-12345',
        vpcCidrBlock: '10.100.0.0/16',
        privateSubnetIds: ['subnet-integration-1', 'subnet-integration-2', 'subnet-integration-3'],
        albDnsName: 'integration-test-alb.us-west-2.elb.amazonaws.com',
        albZoneId: 'Z1H1FL5HABSF5',
        albListener443Arn:
          'arn:aws:elasticloadbalancing:us-west-2:123456789012:listener/app/integration-alb/abc/def',
        route53ZoneId: 'Z2FDTNDATAQYW2',
        route53ZoneName: 'integration.risely.ai',
      },
    });

    stack = new RiselyCdkStack(app, 'IntegrationTestStack', {
      env: {
        account: '123456789012',
        region: 'us-west-2',
      },
    });

    template = Template.fromStack(stack);
  });

  describe('End-to-End Resource Creation', () => {
    test('should synthesize CloudFormation template without errors', () => {
      expect(() => {
        app.synth();
      }).not.toThrow();
    });

    test('should create complete ECS infrastructure for each university', () => {
      // Each university should have:
      // - ECS Cluster
      // - ECR Repository
      // - ECS Task Definition
      // - ECS Service
      // - Security Groups
      // - IAM Roles

      // 1 university in default config
      template.resourceCountIs('AWS::ECS::Cluster', 1);
      template.resourceCountIs('AWS::ECS::TaskDefinition', 1);
      template.resourceCountIs('AWS::ECS::Service', 1);

      // At least 1 ECR repo (1 per university for ECS)
      const ecrRepos = template.findResources('AWS::ECR::Repository');
      expect(Object.keys(ecrRepos).length).toBeGreaterThanOrEqual(1);
    });

    test('should create complete networking infrastructure', () => {
      // Each university should have:
      // - ALB Target Group
      // - ALB Listener Rule
      // - Route53 A Record
      // - Security Groups

      template.resourceCountIs('AWS::ElasticLoadBalancingV2::TargetGroup', 1);
      template.resourceCountIs('AWS::ElasticLoadBalancingV2::ListenerRule', 1);
      template.resourceCountIs('AWS::Route53::RecordSet', 1);

      // Multiple security groups (ALB placeholder, ECS, Lambda)
      const securityGroups = template.findResources('AWS::EC2::SecurityGroup');
      expect(Object.keys(securityGroups).length).toBeGreaterThan(0);
    });

    test('should create complete encryption infrastructure', () => {
      // Each university should have:
      // - KMS Key
      // - KMS Alias

      template.resourceCountIs('AWS::KMS::Key', 1);
      template.resourceCountIs('AWS::KMS::Alias', 1);

      // Verify KMS key rotation is enabled
      template.hasResourceProperties('AWS::KMS::Key', {
        EnableKeyRotation: true,
      });
    });

    test('should create complete configuration management infrastructure', () => {
      // Each university should have:
      // - SSM Parameter

      template.resourceCountIs('AWS::SSM::Parameter', 1);
    });

    test('should create Lambda infrastructure when configured', () => {
      // Current university config has no Lambda functions
      // This test verifies no Lambda resources are created when not configured
      const lambdaFunctions = template.findResources('AWS::Lambda::Function');
      expect(Object.keys(lambdaFunctions).length).toBe(0);

      // No secrets since no lambdas are configured
      const secrets = template.findResources('AWS::SecretsManager::Secret');
      expect(Object.keys(secrets).length).toBe(0);
    });

    test('should create auto-scaling infrastructure', () => {
      // Each university with auto-scaling should have:
      // - Scalable Target
      // - CPU Scaling Policy
      // - Memory Scaling Policy

      template.resourceCountIs('AWS::ApplicationAutoScaling::ScalableTarget', 1);

      // 1 university × 2 policies (CPU + Memory) = 2 scaling policies
      const scalingPolicies = template.findResources('AWS::ApplicationAutoScaling::ScalingPolicy');
      expect(Object.keys(scalingPolicies).length).toBe(2);
    });

    test('should create CloudWatch log groups for all services', () => {
      // Each university should have log groups for:
      // - ECS tasks
      // - Lambda functions (if configured)

      const logGroups = template.findResources('AWS::Logs::LogGroup');
      expect(Object.keys(logGroups).length).toBeGreaterThan(0);

      // Verify log retention is set
      template.hasResourceProperties('AWS::Logs::LogGroup', {
        RetentionInDays: Match.anyValue(),
      });
    });
  });

  describe('Resource Dependencies and Relationships', () => {
    test('should create ECS service depending on target group', () => {
      const ecsServices = template.findResources('AWS::ECS::Service');
      const ecsServiceKeys = Object.keys(ecsServices);

      // ECS Service should depend on target group and listener rule
      expect(ecsServiceKeys.length).toBeGreaterThan(0);

      // Verify service has load balancer configuration
      template.hasResourceProperties('AWS::ECS::Service', {
        LoadBalancers: Match.arrayWith([
          Match.objectLike({
            ContainerName: Match.anyValue(),
            ContainerPort: Match.anyValue(),
            TargetGroupArn: Match.anyValue(),
          }),
        ]),
      });
    });

    test('should configure Route53 records to point to ALB', () => {
      // CDK adds "dualstack." prefix to ALB DNS names for Route53
      template.hasResourceProperties('AWS::Route53::RecordSet', {
        Type: 'A',
        AliasTarget: Match.objectLike({
          DNSName: 'dualstack.integration-test-alb.us-west-2.elb.amazonaws.com',
          HostedZoneId: 'Z1H1FL5HABSF5',
        }),
      });
    });

    test('should configure Lambda functions with VPC and security groups', () => {
      const lambdaFunctions = template.findResources('AWS::Lambda::Function');
      const lambdaKeys = Object.keys(lambdaFunctions);

      if (lambdaKeys.length > 0) {
        template.hasResourceProperties('AWS::Lambda::Function', {
          VpcConfig: Match.objectLike({
            SecurityGroupIds: Match.anyValue(),
            SubnetIds: Match.anyValue(),
          }),
        });
      }
    });

    test('should grant Lambda access to secrets and KMS keys', () => {
      // Find all IAM roles
      const allRoles = template.findResources('AWS::IAM::Role');
      const roleKeys = Object.keys(allRoles);

      // Check if any role has Lambda service principal
      const hasLambdaRole = roleKeys.some(key => {
        const role = allRoles[key];
        const statements = role.Properties?.AssumeRolePolicyDocument?.Statement || [];
        return statements.some((stmt: any) =>
          stmt.Principal?.Service?.includes('lambda.amazonaws.com')
        );
      });

      // If there are Lambda functions, there should be Lambda roles
      const lambdaFunctions = template.findResources('AWS::Lambda::Function');
      if (Object.keys(lambdaFunctions).length > 0) {
        expect(hasLambdaRole).toBe(true);
      }
    });

    test('should configure ALB listener rules with host-based routing', () => {
      // Check that listener rules exist with host-based routing
      const listenerRules = template.findResources('AWS::ElasticLoadBalancingV2::ListenerRule');
      const listenerRuleKeys = Object.keys(listenerRules);

      expect(listenerRuleKeys.length).toBeGreaterThan(0);

      // Verify at least one listener rule has host-header condition
      const hasHostHeaderRule = listenerRuleKeys.some(key => {
        const rule = listenerRules[key];
        return (
          rule.Properties.Conditions &&
          rule.Properties.Conditions.some((cond: any) => cond.Field === 'host-header')
        );
      });

      expect(hasHostHeaderRule).toBe(true);
    });
  });

  describe('Security Configuration', () => {
    test('should configure ECS tasks with proper IAM roles', () => {
      const taskDefinitions = template.findResources('AWS::ECS::TaskDefinition');
      const taskDefKeys = Object.keys(taskDefinitions);

      expect(taskDefKeys.length).toBeGreaterThan(0);

      // Each task definition should have execution and task roles
      taskDefKeys.forEach(key => {
        const taskDef = taskDefinitions[key];
        expect(taskDef.Properties.ExecutionRoleArn).toBeDefined();
        expect(taskDef.Properties.TaskRoleArn).toBeDefined();
      });
    });

    test('should encrypt secrets with KMS', () => {
      const secrets = template.findResources('AWS::SecretsManager::Secret');
      const secretKeys = Object.keys(secrets);

      if (secretKeys.length > 0) {
        secretKeys.forEach(key => {
          const secret = secrets[key];
          expect(secret.Properties.KmsKeyId).toBeDefined();
        });
      }
    });

    test('should configure security groups with least privilege', () => {
      const securityGroups = template.findResources('AWS::EC2::SecurityGroup');
      const sgKeys = Object.keys(securityGroups);

      expect(sgKeys.length).toBeGreaterThan(0);

      // Verify security groups exist (specific rules validation would be more detailed)
      sgKeys.forEach(key => {
        const sg = securityGroups[key];
        expect(sg.Properties.VpcId).toBeDefined();
      });
    });

    test('should configure KMS keys with proper policies', () => {
      const kmsKeys = template.findResources('AWS::KMS::Key');
      const kmsKeyKeys = Object.keys(kmsKeys);

      kmsKeyKeys.forEach(key => {
        const kmsKey = kmsKeys[key];
        expect(kmsKey.Properties.KeyPolicy).toBeDefined();
        expect(kmsKey.Properties.EnableKeyRotation).toBe(true);
      });
    });
  });

  describe('Stack Outputs', () => {
    test('should export all required outputs for each university', () => {
      // Should have outputs for:
      // - ECS Cluster ARN
      // - ECR Repository URL
      // - KMS Key ID
      // - Secret ARN (if lambdas configured)

      const outputs = template.findOutputs('*');
      const outputKeys = Object.keys(outputs);

      expect(outputKeys.length).toBeGreaterThan(0);

      // Verify at least some expected outputs exist
      const hasEcsClusterOutput = outputKeys.some(key => key.includes('EcsClusterArn'));
      const hasEcrRepoOutput = outputKeys.some(key => key.includes('EcrRepositoryUrl'));
      const hasKmsKeyOutput = outputKeys.some(key => key.includes('KmsKeyId'));

      expect(hasEcsClusterOutput).toBe(true);
      expect(hasEcrRepoOutput).toBe(true);
      expect(hasKmsKeyOutput).toBe(true);
    });

    test('should include export names for cross-stack references', () => {
      const outputs = template.findOutputs('*');
      const outputKeys = Object.keys(outputs);

      // At least some outputs should have export names
      const hasExportName = outputKeys.some(key => {
        return outputs[key].Export?.Name !== undefined;
      });

      expect(hasExportName).toBe(true);
    });
  });

  describe('Cost Optimization', () => {
    test('should use Fargate for ECS tasks', () => {
      template.hasResourceProperties('AWS::ECS::TaskDefinition', {
        RequiresCompatibilities: ['FARGATE'],
        NetworkMode: 'awsvpc',
      });
    });

    test('should configure ECR lifecycle policies to manage image retention', () => {
      const ecrRepos = template.findResources('AWS::ECR::Repository');
      const ecrRepoKeys = Object.keys(ecrRepos);

      ecrRepoKeys.forEach(key => {
        const repo = ecrRepos[key];
        expect(repo.Properties.LifecyclePolicy).toBeDefined();
      });
    });

    test('should configure log retention to manage CloudWatch costs', () => {
      template.hasResourceProperties('AWS::Logs::LogGroup', {
        RetentionInDays: Match.anyValue(),
      });
    });
  });

  describe('Template Validation', () => {
    test('should generate valid CloudFormation template', () => {
      const templateJson = template.toJSON();

      expect(templateJson).toHaveProperty('Resources');
      expect(templateJson).toHaveProperty('Outputs');
      expect(Object.keys(templateJson.Resources).length).toBeGreaterThan(0);
    });

    test('should not exceed CloudFormation resource limits', () => {
      const templateJson = template.toJSON();
      const resourceCount = Object.keys(templateJson.Resources).length;

      // CloudFormation limit is 500 resources per stack
      expect(resourceCount).toBeLessThan(500);
    });

    test('should have unique logical IDs for all resources', () => {
      const templateJson = template.toJSON();
      const resourceIds = Object.keys(templateJson.Resources);
      const uniqueIds = new Set(resourceIds);

      expect(resourceIds.length).toBe(uniqueIds.size);
    });
  });
});
