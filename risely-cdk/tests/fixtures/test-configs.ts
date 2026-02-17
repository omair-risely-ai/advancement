import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { UniversityConfig, UniversityEcsModuleProps } from '../../lib/interfaces/university-config';

/**
 * Mock subnets for testing
 */
const mockPrivateSubnets = [
  { subnetId: 'subnet-11111111', availabilityZone: 'us-west-2a' },
  { subnetId: 'subnet-22222222', availabilityZone: 'us-west-2b' },
  { subnetId: 'subnet-33333333', availabilityZone: 'us-west-2c' },
] as unknown as ec2.ISubnet[];

/**
 * Mock VPC for testing - includes required methods for CDK constructs
 */
export const mockVpc = {
  vpcId: 'vpc-12345678',
  vpcCidrBlock: '10.0.0.0/16',
  privateSubnets: mockPrivateSubnets,
  publicSubnets: [],
  isolatedSubnets: [],
  availabilityZones: ['us-west-2a', 'us-west-2b', 'us-west-2c'],
  selectSubnets: () => ({
    subnets: mockPrivateSubnets,
    subnetIds: ['subnet-11111111', 'subnet-22222222', 'subnet-33333333'],
    availabilityZones: ['us-west-2a', 'us-west-2b', 'us-west-2c'],
    hasPublic: false,
    isPendingLookup: false,
  }),
} as unknown as ec2.IVpc;

/**
 * Mock ALB configuration for testing
 */
export const mockAlbConfig = {
  albDnsName: 'my-alb-1234567890.us-west-2.elb.amazonaws.com',
  albZoneId: 'Z1H1FL5HABSF5',
  albListener443Arn:
    'arn:aws:elasticloadbalancing:us-west-2:123456789012:listener/app/my-alb/50dc6c495c0c9188/0467ef3c8400ae65',
};

/**
 * Mock Route53 configuration for testing
 */
export const mockRoute53Config = {
  route53ZoneId: 'Z2FDTNDATAQYW2',
  route53ZoneName: 'dev.risely.ai',
};

/**
 * Valid university configuration for testing
 */
export const validUniversityConfig: UniversityConfig = {
  name: 'test-university',
  dnsName: 'test.dev.risely.ai',
  memory: 2048,
  cpu: 1024,
  desiredCount: 1,
  minTaskCount: 0,
  maxTaskCount: 2,
  containerPort: 3000,
  healthCheckPath: '/health',
  environmentVars: {
    ENVIRONMENT: 'test',
  },
};

/**
 * University configuration with Lambda functions
 */
export const universityConfigWithLambdas: UniversityConfig = {
  ...validUniversityConfig,
  name: 'testlambda', // Shorter name to avoid 32 char limit on target group names
  dnsName: 'testlambda.dev.risely.ai',
  lambdas: [
    {
      name: 'test-image-lambda',
      packageType: 'Image',
      memorySize: 2048,
      timeout: 900,
      scheduleExpression: 'cron(0 18 * * ? *)',
      environmentVars: {
        LAMBDA_ENV: 'test',
      },
    },
    {
      name: 'test-zip-lambda',
      packageType: 'Zip',
      handler: 'index.handler',
      runtime: 'nodejs20.x',
      memorySize: 1024,
      timeout: 300,
    },
  ],
};

/**
 * Minimal university configuration
 */
export const minimalUniversityConfig: UniversityConfig = {
  name: 'minimal-university',
  dnsName: 'minimal.dev.risely.ai',
};

/**
 * Complete UniversityEcsModuleProps for testing
 */
export const validModuleProps: UniversityEcsModuleProps = {
  environment: 'test',
  awsRegion: 'us-west-2',
  rootAccountArn: 'arn:aws:iam::123456789012:root',
  universities: {
    testUniversity: validUniversityConfig,
  },
  vpc: mockVpc,
  ...mockAlbConfig,
  ...mockRoute53Config,
  albPriorityStart: 110,
  tags: {
    Environment: 'test',
    ManagedBy: 'CDK',
    Project: 'Risely',
  },
};

/**
 * Module props with multiple universities
 */
export const multiUniversityModuleProps: UniversityEcsModuleProps = {
  ...validModuleProps,
  universities: {
    universityA: {
      name: 'university-a',
      dnsName: 'university-a.dev.risely.ai',
      albPriority: 100,
    },
    universityB: {
      name: 'university-b',
      dnsName: 'university-b.dev.risely.ai',
      // No priority specified - should be auto-calculated
    },
    universityC: {
      name: 'university-c',
      dnsName: 'university-c.dev.risely.ai',
      // No priority specified - should be auto-calculated
    },
  },
  albPriorityStart: 110,
};

/**
 * Invalid configuration - missing name
 */
export const invalidConfigMissingName: UniversityConfig = {
  name: '',
  dnsName: 'test.dev.risely.ai',
};

/**
 * Invalid configuration - missing dnsName
 */
export const invalidConfigMissingDns: UniversityConfig = {
  name: 'test-university',
  dnsName: '',
};

/**
 * Invalid Lambda config - missing name
 */
export const invalidLambdaConfigMissingName = {
  packageType: 'Image' as const,
  memorySize: 1024,
};

/**
 * Invalid Lambda config - missing packageType
 */
export const invalidLambdaConfigMissingPackageType = {
  name: 'test-lambda',
};

/**
 * Valid Zip Lambda without handler/runtime (should use defaults)
 */
export const zipLambdaWithoutDefaults = {
  name: 'test-zip-lambda',
  packageType: 'Zip' as const,
  memorySize: 1024,
};
