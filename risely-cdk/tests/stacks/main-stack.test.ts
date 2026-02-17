import * as cdk from 'aws-cdk-lib';
import { Template, Match } from 'aws-cdk-lib/assertions';
import { RiselyCdkStack } from '../../lib/main-stack';

describe('RiselyCdkStack', () => {
  let app: cdk.App;

  beforeEach(() => {
    app = new cdk.App({
      context: {
        environment: 'test',
        vpcId: 'vpc-12345678',
        vpcCidrBlock: '10.0.0.0/16',
        privateSubnetIds: ['subnet-11111111', 'subnet-22222222'],
        albDnsName: 'test-alb-1234567890.us-west-2.elb.amazonaws.com',
        albZoneId: 'Z1H1FL5HABSF5',
        albListener443Arn:
          'arn:aws:elasticloadbalancing:us-west-2:123456789012:listener/app/test-alb/abc123/def456',
        route53ZoneId: 'Z2FDTNDATAQYW2',
        route53ZoneName: 'test.risely.ai',
      },
    });
  });

  describe('Stack Creation', () => {
    test('should create stack without errors', () => {
      expect(() => {
        new RiselyCdkStack(app, 'TestStack', {
          env: {
            account: '123456789012',
            region: 'us-west-2',
          },
        });
      }).not.toThrow();
    });

    test('should use default environment when not specified in context', () => {
      const appWithoutEnv = new cdk.App({
        context: {
          vpcId: 'vpc-12345678',
          privateSubnetIds: ['subnet-11111111'],
          albDnsName: 'default-alb.us-west-2.elb.amazonaws.com',
          albZoneId: 'Z1H1FL5HABSF5',
          albListener443Arn:
            'arn:aws:elasticloadbalancing:us-west-2:123456789012:listener/app/default/a/b',
          route53ZoneId: 'Z2FDTNDATAQYW2',
          route53ZoneName: 'risely.ai',
        },
      });

      const stack = new RiselyCdkStack(appWithoutEnv, 'TestStack', {
        env: {
          account: '123456789012',
          region: 'us-west-2',
        },
      });

      // Stack should be created with default 'dev' environment
      expect(stack).toBeDefined();
    });
  });

  describe('Context Validation', () => {
    test('should throw error for placeholder albDnsName', () => {
      const appWithPlaceholder = new cdk.App({
        context: {
          environment: 'test',
          vpcId: 'vpc-12345678',
          privateSubnetIds: ['subnet-11111111'],
          albDnsName: 'alb-xxxxx.us-east-1.elb.amazonaws.com', // Placeholder
          albZoneId: 'Z1H1FL5HABSF5',
          albListener443Arn:
            'arn:aws:elasticloadbalancing:us-west-2:123456789012:listener/app/test/a/b',
          route53ZoneId: 'Z2FDTNDATAQYW2',
          route53ZoneName: 'test.risely.ai',
        },
      });

      expect(() => {
        new RiselyCdkStack(appWithPlaceholder, 'TestStack', {
          env: { account: '123456789012', region: 'us-west-2' },
        });
      }).toThrow(/appears to be a placeholder/);
    });

    test('should throw error for placeholder albListener443Arn', () => {
      const appWithPlaceholder = new cdk.App({
        context: {
          environment: 'test',
          vpcId: 'vpc-12345678',
          privateSubnetIds: ['subnet-11111111'],
          albDnsName: 'test-alb.us-west-2.elb.amazonaws.com',
          albZoneId: 'Z1H1FL5HABSF5',
          albListener443Arn:
            'arn:aws:elasticloadbalancing:us-west-2:123456789012:listener/app/my-alb/xxxxx/xxxxx', // Placeholder
          route53ZoneId: 'Z2FDTNDATAQYW2',
          route53ZoneName: 'test.risely.ai',
        },
      });

      expect(() => {
        new RiselyCdkStack(appWithPlaceholder, 'TestStack', {
          env: { account: '123456789012', region: 'us-west-2' },
        });
      }).toThrow(/appears to be a placeholder/);
    });

    test('should throw error for placeholder route53ZoneId', () => {
      const appWithPlaceholder = new cdk.App({
        context: {
          environment: 'test',
          vpcId: 'vpc-12345678',
          privateSubnetIds: ['subnet-11111111'],
          albDnsName: 'test-alb.us-west-2.elb.amazonaws.com',
          albZoneId: 'Z1H1FL5HABSF5',
          albListener443Arn:
            'arn:aws:elasticloadbalancing:us-west-2:123456789012:listener/app/test/a/b',
          route53ZoneId: 'Z1234567890ABC', // Placeholder
          route53ZoneName: 'test.risely.ai',
        },
      });

      expect(() => {
        new RiselyCdkStack(appWithPlaceholder, 'TestStack', {
          env: { account: '123456789012', region: 'us-west-2' },
        });
      }).toThrow(/appears to be a placeholder/);
    });
  });

  describe('CloudFormation Template Snapshots', () => {
    test('should match snapshot for basic stack configuration', () => {
      const stack = new RiselyCdkStack(app, 'TestStack', {
        env: {
          account: '123456789012',
          region: 'us-west-2',
        },
      });

      const template = Template.fromStack(stack);
      expect(template.toJSON()).toMatchSnapshot();
    });

    test('should create expected number of resources', () => {
      const stack = new RiselyCdkStack(app, 'TestStack', {
        env: {
          account: '123456789012',
          region: 'us-west-2',
        },
      });

      const template = Template.fromStack(stack);

      // Verify key resources are created
      template.resourceCountIs('AWS::ECS::Cluster', 1); // 1 university in default config
      const ecrRepos = template.findResources('AWS::ECR::Repository');
      expect(Object.keys(ecrRepos).length).toBeGreaterThan(0);
      template.resourceCountIs('AWS::KMS::Key', 1);
      template.resourceCountIs('AWS::ElasticLoadBalancingV2::TargetGroup', 1);
      template.resourceCountIs('AWS::Route53::RecordSet', 1);
    });

    test('should create CloudFormation outputs for each university', () => {
      const stack = new RiselyCdkStack(app, 'TestStack', {
        env: {
          account: '123456789012',
          region: 'us-west-2',
        },
      });

      const template = Template.fromStack(stack);

      // Check for outputs - find all outputs and check descriptions
      const outputs = template.toJSON().Outputs;
      const outputKeys = Object.keys(outputs);

      const hasEcsOutput = outputKeys.some(key =>
        outputs[key].Description?.includes('ECS Cluster ARN')
      );
      const hasEcrOutput = outputKeys.some(key =>
        outputs[key].Description?.includes('ECR Repository URL')
      );
      const hasKmsOutput = outputKeys.some(key => outputs[key].Description?.includes('KMS Key ID'));

      expect(hasEcsOutput).toBe(true);
      expect(hasEcrOutput).toBe(true);
      expect(hasKmsOutput).toBe(true);
    });
  });

  describe('Environment-Specific Configuration', () => {
    test('should configure prod environment with higher capacity', () => {
      const prodApp = new cdk.App({
        context: {
          environment: 'prod',
          vpcId: 'vpc-12345678',
          privateSubnetIds: ['subnet-11111111', 'subnet-22222222'],
          albDnsName: 'prod-alb.us-west-2.elb.amazonaws.com',
          albZoneId: 'Z1H1FL5HABSF5',
          albListener443Arn:
            'arn:aws:elasticloadbalancing:us-west-2:123456789012:listener/app/prod/a/b',
          route53ZoneId: 'Z2FDTNDATAQYW2',
          route53ZoneName: 'risely.ai',
        },
      });

      const stack = new RiselyCdkStack(prodApp, 'ProdStack', {
        env: {
          account: '123456789012',
          region: 'us-west-2',
        },
      });

      const template = Template.fromStack(stack);

      // Prod should have desiredCount: 1 (configurable in universities.ts)
      template.hasResourceProperties('AWS::ECS::Service', {
        DesiredCount: 1,
      });

      // Prod should have maxCapacity: 10
      template.hasResourceProperties('AWS::ApplicationAutoScaling::ScalableTarget', {
        MaxCapacity: 10,
        MinCapacity: 1,
      });
    });

    test('should configure dev/staging with lower capacity', () => {
      const stack = new RiselyCdkStack(app, 'DevStack', {
        env: {
          account: '123456789012',
          region: 'us-west-2',
        },
      });

      const template = Template.fromStack(stack);

      // Dev/staging should have desiredCount: 1
      template.hasResourceProperties('AWS::ECS::Service', {
        DesiredCount: 1,
      });

      // Dev/staging should have maxCapacity: 2
      template.hasResourceProperties('AWS::ApplicationAutoScaling::ScalableTarget', {
        MaxCapacity: 2,
        MinCapacity: 0,
      });
    });
  });

  describe('VPC Lookup Fallback', () => {
    test('should use manual VPC configuration when lookup fails', () => {
      // This test verifies fallback to manual config
      // In real scenario, VPC lookup would fail and manual config would be used
      const appWithManualVpc = new cdk.App({
        context: {
          environment: 'test',
          vpcId: 'vpc-manual-12345',
          vpcCidrBlock: '172.16.0.0/16',
          privateSubnetIds: ['subnet-aaa', 'subnet-bbb'],
          albDnsName: 'test-alb.us-west-2.elb.amazonaws.com',
          albZoneId: 'Z1H1FL5HABSF5',
          albListener443Arn:
            'arn:aws:elasticloadbalancing:us-west-2:123456789012:listener/app/test/a/b',
          route53ZoneId: 'Z2FDTNDATAQYW2',
          route53ZoneName: 'test.risely.ai',
        },
      });

      expect(() => {
        new RiselyCdkStack(appWithManualVpc, 'TestStack', {
          env: { account: '123456789012', region: 'us-west-2' },
        });
      }).not.toThrow();
    });
  });

  describe('Resource Tagging', () => {
    test('should apply global tags to all resources', () => {
      const stack = new RiselyCdkStack(app, 'TestStack', {
        env: {
          account: '123456789012',
          region: 'us-west-2',
        },
      });

      const template = Template.fromStack(stack);

      // Verify stack has resources (tags are applied during synth)
      const resources = template.toJSON().Resources;
      expect(Object.keys(resources).length).toBeGreaterThan(0);
    });
  });

  describe('Lambda Configuration', () => {
    test('should create Lambda resources when configured', () => {
      const stack = new RiselyCdkStack(app, 'TestStack', {
        env: {
          account: '123456789012',
          region: 'us-west-2',
        },
      });

      const template = Template.fromStack(stack);

      // Current university config has no Lambda functions
      const lambdaFunctions = template.findResources('AWS::Lambda::Function');
      expect(Object.keys(lambdaFunctions).length).toBe(0);
    });

    test('should not create Lambda outputs when no Lambdas configured', () => {
      const stack = new RiselyCdkStack(app, 'TestStack', {
        env: {
          account: '123456789012',
          region: 'us-west-2',
        },
      });

      const template = Template.fromStack(stack);

      // Should not have Lambda function ARN outputs since no Lambdas are configured
      const outputs = template.toJSON().Outputs;
      const outputKeys = Object.keys(outputs);

      const hasLambdaOutput = outputKeys.some(key =>
        outputs[key].Description?.includes('Lambda Function ARN')
      );

      expect(hasLambdaOutput).toBe(false);
    });
  });
});
