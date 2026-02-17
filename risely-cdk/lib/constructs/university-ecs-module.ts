import { Construct } from 'constructs';
import { IConstruct } from 'constructs';
import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as ecr from 'aws-cdk-lib/aws-ecr';
import * as elbv2 from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as kms from 'aws-cdk-lib/aws-kms';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as route53Targets from 'aws-cdk-lib/aws-route53-targets';
import * as events from 'aws-cdk-lib/aws-events';
import * as eventsTargets from 'aws-cdk-lib/aws-events-targets';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as ecr_assets from 'aws-cdk-lib/aws-ecr-assets';
import * as cr from 'aws-cdk-lib/custom-resources';
import * as path from 'path';
import { ECRDeployment, DockerImageName } from 'cdk-ecr-deployment';
import {
  UniversityEcsModuleProps,
  UniversityConfig,
  LambdaConfig,
  UniversityResourceOutputs,
} from '../interfaces/university-config';

/**
 * AWS CDK Construct for provisioning multi-tenant university infrastructure
 *
 * This construct creates isolated ECS and Lambda resources for each university
 * tenant while sharing common infrastructure components like VPC, ALB, RDS, and ElastiCache.
 *
 * @example
 * ```typescript
 * new UniversityEcsModule(stack, 'UniversityEcs', {
 *   environment: 'dev',
 *   awsRegion: 'us-east-1',
 *   rootAccountArn: 'arn:aws:iam::123456789012:root',
 *   universities: {
 *     westmont: {
 *       name: 'westmont',
 *       dnsName: 'westmont.dev.risely.ai',
 *       desiredCount: 1,
 *     },
 *   },
 *   vpcId: vpc.vpcId,
 *   // ... other shared infrastructure
 * });
 * ```
 */
export class UniversityEcsModule extends Construct {
  /**
   * Map of university names to their resource outputs
   */
  public readonly universityOutputs: Record<string, UniversityResourceOutputs> = {};

  constructor(scope: Construct, id: string, props: UniversityEcsModuleProps) {
    super(scope, id);

    // Validate inputs
    this.validateProps(props);

    // Use the VPC passed from the parent stack (already looked up via Vpc.fromLookup)
    const vpc = props.vpc;

    // Create a placeholder security group for ALB references
    // Note: This is just for CDK to work with imported ALB - the actual ALB has its own security group
    const albPlaceholderSg = new ec2.SecurityGroup(this, 'AlbPlaceholderSecurityGroup', {
      vpc: vpc,
      securityGroupName: `risely-alb-placeholder-sg-${props.environment}`,
      description: 'Placeholder security group for imported ALB references',
      allowAllOutbound: true,
    });

    const albListener = elbv2.ApplicationListener.fromApplicationListenerAttributes(
      this,
      'ImportedAlbListener',
      {
        listenerArn: props.albListener443Arn,
        securityGroup: albPlaceholderSg,
      }
    );

    const hostedZone = route53.HostedZone.fromHostedZoneAttributes(this, 'ImportedHostedZone', {
      hostedZoneId: props.route53ZoneId,
      zoneName: props.route53ZoneName,
    });

    // Calculate ALB priorities if not specified
    const universitiesWithPriorities = this.calculateAlbPriorities(
      props.universities,
      props.albPriorityStart || 110
    );

    // Create resources for each university
    for (const [universityKey, universityConfig] of Object.entries(universitiesWithPriorities)) {
      this.universityOutputs[universityKey] = this.createUniversityResources(
        universityKey,
        universityConfig,
        props,
        vpc,
        albListener,
        hostedZone
      );
    }
  }

  /**
   * Validates the module properties
   */
  private validateProps(props: UniversityEcsModuleProps): void {
    if (!props.universities || Object.keys(props.universities).length === 0) {
      throw new Error('At least one university configuration is required');
    }

    for (const [key, config] of Object.entries(props.universities)) {
      if (!config.name) {
        throw new Error(`University '${key}' must have a name`);
      }
      if (!config.dnsName) {
        throw new Error(`University '${key}' must have a dnsName`);
      }

      // Validate lambda configurations
      if (config.lambdas) {
        for (const lambdaConfig of config.lambdas) {
          if (!lambdaConfig.name) {
            throw new Error(`Lambda in university '${key}' must have a name`);
          }
          if (!lambdaConfig.packageType) {
            throw new Error(`Lambda '${lambdaConfig.name}' must have a packageType`);
          }
          if (lambdaConfig.packageType === 'Zip' && !lambdaConfig.handler) {
            lambdaConfig.handler = 'index.handler';
          }
          if (lambdaConfig.packageType === 'Zip' && !lambdaConfig.runtime) {
            lambdaConfig.runtime = 'nodejs20.x';
          }
        }
      }
    }
  }

  /**
   * Generates a stable hash-based priority from a university name.
   * Uses two hash components to virtually eliminate collisions:
   * - Primary hash determines the base priority (spread across range)
   * - Secondary hash provides a unique offset within a bucket
   *
   * This ensures the same university always gets the same priority,
   * regardless of what other universities are added or removed.
   *
   * @param name - University name to hash
   * @returns A deterministic priority number between 100 and 49000
   */
  private hashToPriority(name: string): number {
    // Primary hash (djb2 algorithm)
    let hash1 = 5381;
    for (let i = 0; i < name.length; i++) {
      hash1 = (hash1 << 5) + hash1 + name.charCodeAt(i);
      hash1 = hash1 & hash1;
    }

    // Secondary hash (sdbm algorithm) - provides uniqueness for collision avoidance
    let hash2 = 0;
    for (let i = 0; i < name.length; i++) {
      hash2 = name.charCodeAt(i) + (hash2 << 6) + (hash2 << 16) - hash2;
      hash2 = hash2 & hash2;
    }

    // Combine both hashes for a more unique result
    // Range: 100 to 49000 (ALB supports 1-50000, leaving buffer)
    const combined = Math.abs(hash1 ^ hash2);
    const priority = 100 + (combined % 48900);

    return priority;
  }

  /**
   * Calculates ALB priorities for universities that don't have one specified.
   * Uses a dual-hash approach to generate stable, collision-resistant priorities
   * based on university name. Each university gets the same priority regardless
   * of what other universities are added or removed.
   *
   * In the rare case of a collision, throws an error prompting manual override.
   */
  private calculateAlbPriorities(
    universities: Record<string, UniversityConfig>,
    _startPriority: number // kept for backwards compatibility but not used
  ): Record<string, UniversityConfig> {
    const result: Record<string, UniversityConfig> = {};
    const usedPriorities = new Map<number, string>(); // priority -> university name

    for (const key of Object.keys(universities)) {
      const config = { ...universities[key] };

      if (config.albPriority !== undefined) {
        // Check for conflict with explicit priority
        const existing = usedPriorities.get(config.albPriority);
        if (existing) {
          throw new Error(
            `ALB priority collision: '${config.name}' and '${existing}' both have priority ${config.albPriority}. ` +
              `Please set a different explicit albPriority for one of them.`
          );
        }
        usedPriorities.set(config.albPriority, config.name);
      } else {
        // Generate hash-based priority
        const priority = this.hashToPriority(config.name);

        // Check for collision (extremely rare with dual-hash)
        const existing = usedPriorities.get(priority);
        if (existing) {
          throw new Error(
            `ALB priority hash collision: '${config.name}' and '${existing}' both hash to priority ${priority}. ` +
              `Please set an explicit albPriority for '${config.name}' in the config.`
          );
        }

        config.albPriority = priority;
        usedPriorities.set(priority, config.name);
      }

      result[key] = config;
    }

    return result;
  }

  /**
   * Creates all resources for a single university
   */
  private createUniversityResources(
    universityKey: string,
    config: UniversityConfig,
    props: UniversityEcsModuleProps,
    vpc: ec2.IVpc,
    albListener: elbv2.IApplicationListener,
    hostedZone: route53.IHostedZone
  ): UniversityResourceOutputs {
    const universityName = config.name;
    const env = props.environment;

    // Create ECS Task Execution Role
    const taskExecutionRole = this.createTaskExecutionRole(universityName, env, props);

    // Create ECS Security Group
    const ecsSecurityGroup = this.createEcsSecurityGroup(universityName, env, vpc);

    // Create KMS key
    const kmsKey = this.createKmsKey(universityName, env, props);

    // Determine if we need to create a secret
    // Create secret if: lambdas are configured OR database setup is enabled
    const enableDatabaseSetup =
      props.enableDatabaseSetup !== false && props.rdsHost && props.rdsMasterSecretArn;
    const needsSecret = (config.lambdas && config.lambdas.length > 0) || enableDatabaseSetup;

    // Create Secrets Manager secret
    const secret = needsSecret ? this.createSecret(universityName, env, kmsKey) : undefined;

    // Create SSM parameter
    const ssmParameter = this.createSsmParameter(universityName, env, kmsKey);

    // Create database setup custom resource (if RDS config is provided)
    let databaseSetupOutput: { databaseName: string; databaseUser: string } | undefined;
    if (enableDatabaseSetup && secret) {
      databaseSetupOutput = this.createDatabaseSetupCustomResource(
        universityName,
        env,
        props,
        vpc,
        kmsKey,
        secret,
        ssmParameter
      );
    }

    // Create ECS Cluster
    const ecsCluster = this.createEcsCluster(universityName, env, vpc);

    // Create ECR repository for ECS
    const ecsEcrRepository = this.createEcrRepository(universityName, env);

    // Create ECS Task Definition
    const taskDefinition = this.createTaskDefinition(
      universityName,
      env,
      config,
      props,
      ecsEcrRepository,
      taskExecutionRole,
      ssmParameter
    );

    // Grant KMS key access to task execution role
    this.grantKmsAccessToTaskExecRole(kmsKey, taskExecutionRole);

    // Grant ECR access to task execution role for GitHub Actions updates
    // This allows GitHub Actions to push images and ECS to pull them later
    ecsEcrRepository.grantPull(taskExecutionRole);

    // Create ALB Target Group
    const targetGroup = this.createTargetGroup(universityName, env, config, vpc);

    // Create ECS Service
    const ecsService = this.createEcsService(
      universityName,
      env,
      config,
      ecsCluster,
      taskDefinition,
      targetGroup,
      vpc,
      ecsSecurityGroup
    );

    // Create ALB Listener Rule
    this.createAlbListenerRule(universityName, config, albListener, targetGroup);

    // Create Route53 Record
    const route53Record = this.createRoute53Record(universityName, config, hostedZone, props);

    // Create Lambda functions (only if lambdas are configured)
    const lambdaOutputs = secret
      ? this.createLambdaFunctions(universityName, env, config, props, vpc, kmsKey, secret)
      : {};

    // Apply tags - collect all resources
    const taggableResources: IConstruct[] = [
      ecsCluster,
      ecsEcrRepository,
      taskDefinition,
      targetGroup,
      kmsKey,
      ssmParameter,
    ];

    // Only add secret to tags if it was created
    if (secret) {
      taggableResources.push(secret as IConstruct);
    }

    this.applyTags(universityName, env, props, ...taggableResources);

    return {
      ecsClusterArn: ecsCluster.clusterArn,
      ecsClusterName: ecsCluster.clusterName,
      ecsEcrRepositoryUrl: ecsEcrRepository.repositoryUri,
      taskDefinitionArn: taskDefinition.taskDefinitionArn,
      ecsServiceName: ecsService.serviceName,
      targetGroupArn: targetGroup.targetGroupArn,
      kmsKeyId: kmsKey.keyId,
      kmsKeyArn: kmsKey.keyArn,
      ssmParameterName: ssmParameter.parameterName,
      secretName: secret?.secretName || '',
      secretArn: secret?.secretArn || '',
      lambdas: lambdaOutputs,
      route53RecordName: route53Record.domainName,
      databaseName: databaseSetupOutput?.databaseName,
      databaseUser: databaseSetupOutput?.databaseUser,
    };
  }

  /**
   * Creates ECS Task Execution Role for the university
   */
  private createTaskExecutionRole(
    universityName: string,
    env: string,
    props: UniversityEcsModuleProps
  ): iam.Role {
    const role = new iam.Role(this, `${universityName}-${env}-TaskExecRole`, {
      roleName: `${universityName}-${env}-ecs-task-execution-role`,
      assumedBy: new iam.ServicePrincipal('ecs-tasks.amazonaws.com'),
      description: `ECS Task Execution Role for ${universityName}-${env}`,
    });

    // Add AWS managed policies
    role.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AmazonECSTaskExecutionRolePolicy')
    );
    role.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName('AmazonSSMManagedInstanceCore')
    );

    // Allow access to Secrets Manager secrets matching pattern: *-{environment}-*
    role.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['secretsmanager:GetSecretValue', 'secretsmanager:DescribeSecret'],
        resources: [
          `arn:aws:secretsmanager:${props.awsRegion}:${cdk.Aws.ACCOUNT_ID}:secret:*-${env}-*`,
        ],
      })
    );

    // Allow access to SSM Parameter Store for this university
    role.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['ssm:GetParameters', 'ssm:GetParameter', 'ssm:GetParameterHistory'],
        resources: [
          `arn:aws:ssm:${props.awsRegion}:${cdk.Aws.ACCOUNT_ID}:parameter/${universityName}-${env}-parameters`,
        ],
      })
    );

    // Allow ECS ExecuteCommand
    role.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['ecs:ExecuteCommand'],
        resources: [
          `arn:aws:ecs:${props.awsRegion}:${cdk.Aws.ACCOUNT_ID}:cluster/${universityName}-${env}-cluster/*`,
          `arn:aws:ecs:${props.awsRegion}:${cdk.Aws.ACCOUNT_ID}:task/${universityName}-${env}-cluster/*`,
        ],
      })
    );

    // Allow ECS tagging operations
    role.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['ecs:TagResource', 'ecs:UntagResource', 'ecs:ListTagsForResource'],
        resources: ['*'],
      })
    );

    // Allow KMS decrypt for encrypted logs and secrets (will be granted access after KMS key is created)
    role.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['kms:Decrypt', 'kms:DescribeKey'],
        resources: ['*'], // Will be scoped to university KMS key via key policy
      })
    );

    return role;
  }

  /**
   * Creates a KMS key for the university
   */
  private createKmsKey(
    universityName: string,
    env: string,
    props: UniversityEcsModuleProps
  ): kms.Key {
    const keyAlias = `alias/${universityName}-${env}-key`;

    const key = new kms.Key(this, `${universityName}-${env}-KmsKey`, {
      description: `KMS key for ${universityName}-${env} environment`,
      enableKeyRotation: true,
      alias: keyAlias,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // Grant root account administrative access
    key.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: 'Enable IAM User Permissions',
        effect: iam.Effect.ALLOW,
        principals: [new iam.AccountRootPrincipal()],
        actions: ['kms:*'],
        resources: ['*'],
      })
    );

    // Grant usage permissions for AWS services
    key.addToResourcePolicy(
      new iam.PolicyStatement({
        sid: 'Allow services to use the key',
        effect: iam.Effect.ALLOW,
        principals: [new iam.ServicePrincipal('logs.amazonaws.com')],
        actions: [
          'kms:Encrypt',
          'kms:Decrypt',
          'kms:ReEncrypt*',
          'kms:GenerateDataKey*',
          'kms:CreateGrant',
          'kms:DescribeKey',
        ],
        resources: ['*'],
        conditions: {
          ArnLike: {
            'kms:EncryptionContext:aws:logs:arn': `arn:aws:logs:${props.awsRegion}:${cdk.Aws.ACCOUNT_ID}:*`,
          },
        },
      })
    );

    return key;
  }

  /**
   * Grants KMS key permissions to the task execution role
   */
  private grantKmsAccessToTaskExecRole(kmsKey: kms.IKey, taskExecutionRole: iam.IRole): void {
    kmsKey.grant(taskExecutionRole, 'kms:Decrypt', 'kms:DescribeKey', 'kms:GenerateDataKey');
  }

  /**
   * Creates a Secrets Manager secret for Lambda functions
   */
  private createSecret(
    universityName: string,
    env: string,
    kmsKey: kms.IKey
  ): secretsmanager.Secret {
    return new secretsmanager.Secret(this, `${universityName}-${env}-LambdaSecret`, {
      secretName: `${universityName}-${env}-lambda-secret`,
      description: `Secrets for ${universityName}-${env} Lambda functions`,
      encryptionKey: kmsKey,
      secretObjectValue: {}, // Empty object as placeholder
    });
  }

  /**
   * Creates an SSM parameter for ECS task
   */
  private createSsmParameter(
    universityName: string,
    env: string,
    _kmsKey: kms.IKey
  ): ssm.StringParameter {
    return new ssm.StringParameter(this, `${universityName}-${env}-SsmParameter`, {
      parameterName: `/${universityName}-${env}-parameters`,
      description: `Secrets for the ${universityName}-${env} environment`,
      stringValue: 'test', // Placeholder value
      tier: ssm.ParameterTier.STANDARD,
    });
  }

  /**
   * Creates a security group for ECS tasks
   */
  private createEcsSecurityGroup(
    universityName: string,
    env: string,
    vpc: ec2.IVpc
  ): ec2.SecurityGroup {
    const securityGroup = new ec2.SecurityGroup(this, `${universityName}-${env}-EcsSecurityGroup`, {
      vpc: vpc,
      securityGroupName: `${universityName}-${env}-ecs-sg`,
      description: `Security group for ${universityName}-${env} ECS tasks`,
      allowAllOutbound: true,
    });

    // Allow inbound traffic from ALB on the container port
    // Note: You may want to restrict this to specific ALB security group
    securityGroup.addIngressRule(
      ec2.Peer.ipv4(vpc.vpcCidrBlock),
      ec2.Port.allTraffic(),
      'Allow all traffic from VPC'
    );

    return securityGroup;
  }

  /**
   * Creates an ECS cluster
   */
  private createEcsCluster(universityName: string, env: string, vpc: ec2.IVpc): ecs.Cluster {
    return new ecs.Cluster(this, `${universityName}-${env}-Cluster`, {
      clusterName: `${universityName}-${env}-cluster`,
      vpc: vpc,
      containerInsightsV2: ecs.ContainerInsights.ENABLED,
      enableFargateCapacityProviders: true,
    });
  }

  /**
   * Creates an ECR repository
   */
  private createEcrRepository(
    universityName: string,
    env: string,
    purpose?: string
  ): ecr.Repository {
    const nameSuffix = purpose ? `-${purpose}` : '';
    const repository = new ecr.Repository(this, `${universityName}-${env}${nameSuffix}-Ecr`, {
      repositoryName: `${universityName}-${env}${nameSuffix}-ecr`,
      imageScanOnPush: true,
      imageTagMutability: ecr.TagMutability.MUTABLE,
      lifecycleRules: [
        {
          description: 'Keep last 3 images with any tag',
          maxImageCount: 3,
          tagStatus: ecr.TagStatus.ANY,
        },
        {
          description: 'Remove untagged images older than 2 days',
          maxImageAge: cdk.Duration.days(2),
          tagStatus: ecr.TagStatus.UNTAGGED,
        },
      ],
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    return repository;
  }

  /**
   * Creates an ECS task definition
   */
  private createTaskDefinition(
    universityName: string,
    env: string,
    config: UniversityConfig,
    props: UniversityEcsModuleProps,
    ecrRepository: ecr.IRepository,
    taskExecutionRole: iam.IRole,
    ssmParameter: ssm.IParameter
  ): ecs.FargateTaskDefinition {
    const taskDef = new ecs.FargateTaskDefinition(this, `${universityName}-${env}-TaskDefinition`, {
      family: `${universityName}-${env}-td`,
      cpu: config.cpu || 1024,
      memoryLimitMiB: config.memory || 2048,
      executionRole: taskExecutionRole,
    });

    // Create log group
    const logGroup = new logs.LogGroup(this, `${universityName}-${env}-LogGroup`, {
      logGroupName: `/ecs/${universityName}-${env}-td`,
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Add container
    const container = taskDef.addContainer(`${universityName}-${env}-container`, {
      containerName: `${universityName}-${env}-container`,
      // Use public Amazon Linux image as placeholder until custom image is pushed to ECR
      image: ecs.ContainerImage.fromRegistry('public.ecr.aws/vdocipher/node-sample:latest'),
      logging: ecs.LogDriver.awsLogs({
        streamPrefix: 'ecs',
        logGroup: logGroup,
      }),
      environment: config.environmentVars || {},
      secrets: {
        SECRETS: ecs.Secret.fromSsmParameter(ssmParameter),
      },
    });

    container.addPortMappings({
      containerPort: config.containerPort || 3000,
      protocol: ecs.Protocol.TCP,
    });

    return taskDef;
  }

  /**
   * Creates an ALB target group
   */
  private createTargetGroup(
    universityName: string,
    env: string,
    config: UniversityConfig,
    vpc: ec2.IVpc
  ): elbv2.ApplicationTargetGroup {
    return new elbv2.ApplicationTargetGroup(this, `${universityName}-${env}-TargetGroup`, {
      targetGroupName: `${universityName}-${env}-tg`,
      vpc: vpc,
      port: config.containerPort || 3000,
      protocol: elbv2.ApplicationProtocol.HTTP,
      targetType: elbv2.TargetType.IP,
      healthCheck: {
        path: config.healthCheckPath || '/',
        interval: cdk.Duration.seconds(10),
        timeout: cdk.Duration.seconds(5),
        healthyThresholdCount: 2,
        unhealthyThresholdCount: 2,
        protocol: elbv2.Protocol.HTTP,
      },
      deregistrationDelay: cdk.Duration.seconds(5),
    });
  }

  /**
   * Creates an ECS service
   */
  private createEcsService(
    universityName: string,
    env: string,
    config: UniversityConfig,
    cluster: ecs.ICluster,
    taskDefinition: ecs.FargateTaskDefinition,
    targetGroup: elbv2.IApplicationTargetGroup,
    vpc: ec2.IVpc,
    securityGroup: ec2.ISecurityGroup
  ): ecs.FargateService {
    const service = new ecs.FargateService(this, `${universityName}-${env}-Service`, {
      serviceName: `${universityName}-service`,
      cluster: cluster,
      taskDefinition: taskDefinition,
      desiredCount: config.desiredCount || 0,
      assignPublicIp: false,
      securityGroups: [securityGroup],
      vpcSubnets: {
        subnets: vpc.privateSubnets,
      },
      healthCheckGracePeriod: cdk.Duration.seconds(120),
      circuitBreaker: {
        enable: true,
        rollback: true,
      },
      capacityProviderStrategies: [
        {
          capacityProvider: 'FARGATE',
          weight: 1,
          base: 0,
        },
      ],
      // Deployment configuration for zero-downtime deployments
      minHealthyPercent: 100, // Maintain at least 100% of desired tasks during deployments
      maxHealthyPercent: 200, // Allow up to 200% during rolling updates (new tasks start before old ones stop)
    });

    // Attach to target group
    service.attachToApplicationTargetGroup(targetGroup);

    // Configure auto-scaling if needed
    if ((config.minTaskCount || 0) > 0 || (config.maxTaskCount || 0) > 0) {
      const scaling = service.autoScaleTaskCount({
        minCapacity: config.minTaskCount || 0,
        maxCapacity: config.maxTaskCount || 0,
      });

      scaling.scaleOnCpuUtilization(`${universityName}-${env}-CpuScaling`, {
        targetUtilizationPercent: 70,
      });

      scaling.scaleOnMemoryUtilization(`${universityName}-${env}-MemoryScaling`, {
        targetUtilizationPercent: 80,
      });
    }

    return service;
  }

  /**
   * Creates an ALB listener rule
   */
  private createAlbListenerRule(
    universityName: string,
    config: UniversityConfig,
    listener: elbv2.IApplicationListener,
    targetGroup: elbv2.IApplicationTargetGroup
  ): elbv2.ApplicationListenerRule {
    return new elbv2.ApplicationListenerRule(this, `${universityName}-ListenerRule`, {
      listener: listener,
      priority: config.albPriority!,
      conditions: [elbv2.ListenerCondition.hostHeaders([config.dnsName])],
      action: elbv2.ListenerAction.forward([targetGroup]),
    });
  }

  /**
   * Creates a Route53 record
   */
  private createRoute53Record(
    universityName: string,
    config: UniversityConfig,
    hostedZone: route53.IHostedZone,
    props: UniversityEcsModuleProps
  ): route53.ARecord {
    // Get the ALB placeholder security group created in constructor
    const albPlaceholderSg = this.node.findChild(
      'AlbPlaceholderSecurityGroup'
    ) as ec2.ISecurityGroup;

    const albTarget = route53.RecordTarget.fromAlias(
      new route53Targets.LoadBalancerTarget(
        elbv2.ApplicationLoadBalancer.fromApplicationLoadBalancerAttributes(
          this,
          `${universityName}-AlbForRoute53`,
          {
            loadBalancerArn: `arn:aws:elasticloadbalancing:${props.awsRegion}:${cdk.Aws.ACCOUNT_ID}:loadbalancer/app/placeholder/placeholder`,
            loadBalancerDnsName: props.albDnsName,
            loadBalancerCanonicalHostedZoneId: props.albZoneId,
            securityGroupId: albPlaceholderSg.securityGroupId,
          }
        )
      )
    );

    return new route53.ARecord(this, `${universityName}-Route53Record`, {
      zone: hostedZone,
      recordName: config.dnsName,
      target: albTarget,
    });
  }

  /**
   * Creates Lambda functions for a university
   */
  private createLambdaFunctions(
    universityName: string,
    env: string,
    config: UniversityConfig,
    props: UniversityEcsModuleProps,
    vpc: ec2.IVpc,
    kmsKey: kms.IKey,
    secret: secretsmanager.ISecret
  ): Record<string, any> {
    const lambdaOutputs: Record<string, any> = {};

    if (!config.lambdas || config.lambdas.length === 0) {
      return lambdaOutputs;
    }

    for (const lambdaConfig of config.lambdas) {
      const lambdaOutput = this.createLambdaFunction(
        universityName,
        env,
        lambdaConfig,
        props,
        vpc,
        kmsKey,
        secret
      );
      lambdaOutputs[lambdaConfig.name] = lambdaOutput;
    }

    return lambdaOutputs;
  }

  /**
   * Creates a single Lambda function
   */
  private createLambdaFunction(
    universityName: string,
    env: string,
    lambdaConfig: LambdaConfig,
    props: UniversityEcsModuleProps,
    vpc: ec2.IVpc,
    kmsKey: kms.IKey,
    secret: secretsmanager.ISecret
  ): any {
    const functionName = `${universityName}-${env}-${lambdaConfig.name}`;

    // Create security group for Lambda
    const lambdaSg = new ec2.SecurityGroup(this, `${functionName}-SG`, {
      vpc: vpc,
      securityGroupName: `${functionName}-lambda-SG`,
      description: `Security group for ${functionName} Lambda function`,
      allowAllOutbound: true,
    });

    lambdaSg.addIngressRule(
      ec2.Peer.ipv4(vpc.vpcCidrBlock),
      ec2.Port.allTraffic(),
      'Allow all traffic from VPC'
    );

    // Create Lambda execution role
    const lambdaRole = new iam.Role(this, `${functionName}-Role`, {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      description: `Execution role for ${functionName}`,
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaVPCAccessExecutionRole'),
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    // Grant Secrets Manager permissions
    secret.grantRead(lambdaRole);

    // if dont need write permissions on secret, remove the line below
    secret.grantWrite(lambdaRole);

    // Grant KMS permissions
    kmsKey.grant(
      lambdaRole,
      'kms:Decrypt',
      'kms:Encrypt',
      'kms:GenerateDataKey',
      'kms:DescribeKey'
    );

    // Grant CloudWatch metrics permissions
    lambdaRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['cloudwatch:PutMetricData'],
        resources: ['*'],
      })
    );

    let lambdaFunction: lambda.Function;
    let ecrRepositoryUrl: string | undefined;

    if (lambdaConfig.packageType === 'Image') {
      // (A) Create target ECR repository for Lambda
      const lambdaEcr = this.createEcrRepository(
        universityName,
        env,
        lambdaConfig.name
      );
      ecrRepositoryUrl = lambdaEcr.repositoryUri;

      // (B) Create a tiny bootstrap image asset from minimal folder
      // This is built once and copied to target repo; CDK won't rebuild it on every deploy
      const bootstrapAsset = new ecr_assets.DockerImageAsset(
        this,
        `${functionName}-BootstrapAsset`,
        {
          directory: './lambda-placeholder',
          file: 'Dockerfile.lambda-placeholder',
        }
      );

      // (C) Seed target repo with :latest tag
      // This copies the bootstrap image to the Lambda's ECR repo as :latest so it's not empty
      // GitHub Actions will later overwrite this with the real image (also as :latest)
      const seedRepo = new ECRDeployment(this, `${functionName}-SeedRepo`, {
        src: new DockerImageName(bootstrapAsset.imageUri),
        dest: new DockerImageName(`${lambdaEcr.repositoryUri}:latest`),
      });

      // (D) Create Lambda from target ECR repo using :latest tag
      // After deployment, GitHub Actions will push real images with same tag:
      // docker push <ecr-repo-url>:latest
      // CDK will see Lambda is already using :latest and won't overwrite on future deploys
      lambdaFunction = new lambda.DockerImageFunction(this, `${functionName}-Function`, {
        functionName: functionName,
        code: lambda.DockerImageCode.fromEcr(lambdaEcr, { tagOrDigest: 'latest' }),
        memorySize: lambdaConfig.memorySize || 2048,
        timeout: cdk.Duration.seconds(lambdaConfig.timeout || 900),
        vpc: vpc,
        vpcSubnets: {
          subnets: vpc.privateSubnets,
        },
        securityGroups: [lambdaSg],
        role: lambdaRole,
        environment: {
          SECRET_NAME: secret.secretName,
          ...(lambdaConfig.environmentVars || {}),
        },
      });

      // Ensure seed runs before Lambda creation/update
      lambdaFunction.node.addDependency(seedRepo);
    } else {
      // Zip-based Lambda
      lambdaFunction = new lambda.Function(this, `${functionName}-Function`, {
        functionName: functionName,
        runtime: this.getLambdaRuntime(lambdaConfig.runtime || 'nodejs20.x'),
        handler: lambdaConfig.handler || 'index.handler',
        code: lambda.Code.fromInline('exports.handler = async (event) => { return {}; };'), // Placeholder
        memorySize: lambdaConfig.memorySize || 2048,
        timeout: cdk.Duration.seconds(lambdaConfig.timeout || 900),
        vpc: vpc,
        vpcSubnets: {
          subnets: vpc.privateSubnets,
        },
        securityGroups: [lambdaSg],
        role: lambdaRole,
        environment: {
          SECRET_NAME: secret.secretName,
          ...(lambdaConfig.environmentVars || {}),
        },
      });
    }

    // Create EventBridge schedules
    const scheduleRuleNames: string[] = [];

    // Handle new schedules array (takes precedence)
    if (lambdaConfig.schedules && lambdaConfig.schedules.length > 0) {
      for (const scheduleConfig of lambdaConfig.schedules) {
        const ruleName = `${functionName}-${scheduleConfig.name}-schedule`;
        const rule = new events.Rule(this, `${functionName}-${scheduleConfig.name}-Schedule`, {
          ruleName: ruleName,
          description: `Scheduled trigger for ${functionName} - ${scheduleConfig.name}`,
          schedule: this.parseScheduleExpression(scheduleConfig.scheduleExpression),
        });

        // Add target with optional input payload
        const targetProps: eventsTargets.LambdaFunctionProps = scheduleConfig.input
          ? { event: events.RuleTargetInput.fromObject(scheduleConfig.input) }
          : {};

        rule.addTarget(new eventsTargets.LambdaFunction(lambdaFunction, targetProps));
        scheduleRuleNames.push(rule.ruleName);
      }
    }
    // Handle legacy scheduleExpression (backward compatibility)
    else if (lambdaConfig.scheduleExpression) {
      const rule = new events.Rule(this, `${functionName}-Schedule`, {
        ruleName: `${functionName}-schedule`,
        description: `Scheduled trigger for ${functionName}`,
        schedule: this.parseScheduleExpression(lambdaConfig.scheduleExpression),
      });

      rule.addTarget(new eventsTargets.LambdaFunction(lambdaFunction));
      scheduleRuleNames.push(rule.ruleName);
    }

    return {
      functionArn: lambdaFunction.functionArn,
      functionName: lambdaFunction.functionName,
      ecrRepositoryUrl: ecrRepositoryUrl,
      securityGroupId: lambdaSg.securityGroupId,
      scheduleRuleNames: scheduleRuleNames.length > 0 ? scheduleRuleNames : undefined,
    };
  }

  /**
   * Converts runtime string to Lambda Runtime object
   */
  private getLambdaRuntime(runtimeStr: string): lambda.Runtime {
    const runtimeMap: Record<string, lambda.Runtime> = {
      'nodejs20.x': lambda.Runtime.NODEJS_20_X,
      'nodejs18.x': lambda.Runtime.NODEJS_18_X,
      'python3.12': lambda.Runtime.PYTHON_3_12,
      'python3.11': lambda.Runtime.PYTHON_3_11,
      'python3.10': lambda.Runtime.PYTHON_3_10,
      java21: lambda.Runtime.JAVA_21,
      java17: lambda.Runtime.JAVA_17,
      java11: lambda.Runtime.JAVA_11,
    };

    return runtimeMap[runtimeStr] || lambda.Runtime.NODEJS_20_X;
  }

  /**
   * Parses schedule expression string to EventBridge Schedule
   */
  private parseScheduleExpression(expression: string): events.Schedule {
    if (expression.startsWith('cron(')) {
      const cronExpr = expression.substring(5, expression.length - 1);
      return events.Schedule.expression(`cron(${cronExpr})`);
    } else if (expression.startsWith('rate(')) {
      const rateExpr = expression.substring(5, expression.length - 1);
      return events.Schedule.expression(`rate(${rateExpr})`);
    }
    throw new Error(`Invalid schedule expression: ${expression}`);
  }

  /**
   * Applies tags to all resources
   */
  private applyTags(
    universityName: string,
    env: string,
    props: UniversityEcsModuleProps,
    ...resources: IConstruct[]
  ): void {
    const baseTags = {
      Environment: env,
      University: universityName,
      ManagedBy: 'CDK',
      ...(props.tags || {}),
    };

    for (const resource of resources) {
      Object.entries(baseTags).forEach(([key, value]) => {
        cdk.Tags.of(resource).add(key, value);
      });
    }
  }

  /**
   * Creates a CDK Custom Resource to set up database and user in RDS
   * This runs once during stack deployment after Secret and SSM Parameter are created
   */
  private createDatabaseSetupCustomResource(
    universityName: string,
    env: string,
    props: UniversityEcsModuleProps,
    vpc: ec2.IVpc,
    kmsKey: kms.IKey,
    secret: secretsmanager.Secret,
    ssmParameter: ssm.StringParameter
  ): { databaseName: string; databaseUser: string } {
    const dbName = `${universityName}_${env}`;

    // Create security group for the database setup Lambda
    const dbSetupSg = new ec2.SecurityGroup(this, `${universityName}-${env}-DbSetupSg`, {
      vpc,
      securityGroupName: `${universityName}-${env}-db-setup-sg`,
      description: `Security group for ${universityName}-${env} database setup Lambda`,
      allowAllOutbound: true, // Needs to reach RDS and AWS APIs
    });

    // Create IAM role for the database setup Lambda
    const dbSetupRole = new iam.Role(this, `${universityName}-${env}-DbSetupRole`, {
      roleName: `${universityName}-${env}-db-setup-role`,
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      description: `Role for ${universityName}-${env} database setup Lambda`,
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaVPCAccessExecutionRole'),
      ],
    });

    // Grant permissions to read master RDS credentials
    dbSetupRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['secretsmanager:GetSecretValue'],
        resources: [props.rdsMasterSecretArn!],
      })
    );

    // Grant permissions to update university secret
    secret.grantRead(dbSetupRole);
    secret.grantWrite(dbSetupRole);

    // Grant permissions to update SSM parameter
    ssmParameter.grantWrite(dbSetupRole);

    // Grant KMS permissions for university-specific key
    kmsKey.grantEncryptDecrypt(dbSetupRole);

    // Grant KMS permissions for shared key (if provided)
    if (props.kmsKeyArn) {
      const sharedKmsKey = kms.Key.fromKeyArn(
        this,
        `${universityName}-${env}-SharedKmsKey`,
        props.kmsKeyArn
      );
      sharedKmsKey.grantEncryptDecrypt(dbSetupRole);
    }

    // Create the database setup Lambda function
    const dbSetupLambda = new lambda.Function(this, `${universityName}-${env}-DbSetupLambda`, {
      functionName: `${universityName}-${env}-db-setup`,
      description: `Database setup for ${universityName}-${env}`,
      runtime: lambda.Runtime.PYTHON_3_11,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../../lambda/db-setup'), {
        bundling: {
          image: lambda.Runtime.PYTHON_3_11.bundlingImage,
          command: [
            'bash',
            '-c',
            'pip install -r requirements.txt -t /asset-output && cp -au . /asset-output',
          ],
        },
      }),
      timeout: cdk.Duration.minutes(5),
      memorySize: 256,
      vpc,
      vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS },
      securityGroups: [dbSetupSg],
      role: dbSetupRole,
      environment: {
        LOG_LEVEL: 'INFO',
      },
    });

    // Create Custom Resource Provider
    const provider = new cr.Provider(this, `${universityName}-${env}-DbSetupProvider`, {
      onEventHandler: dbSetupLambda,
      logRetention: logs.RetentionDays.ONE_WEEK,
    });

    // Create Custom Resource
    const dbSetupResource = new cdk.CustomResource(
      this,
      `${universityName}-${env}-DbSetupResource`,
      {
        serviceToken: provider.serviceToken,
        properties: {
          universityName: universityName,
          environment: env,
          rdsHost: props.rdsHost,
          rdsMasterSecretArn: props.rdsMasterSecretArn,
          targetSecretArn: secret.secretArn,
          targetSsmParameterName: ssmParameter.parameterName,
          kmsKeyId: kmsKey.keyId,
          dropOnDelete: props.dropDatabaseOnDelete ? 'true' : 'false',
          // Add a timestamp to force re-evaluation on updates (if needed)
          // timestamp: Date.now().toString(),
        },
      }
    );

    // Ensure Custom Resource runs after Secret and SSM Parameter are created
    dbSetupResource.node.addDependency(secret);
    dbSetupResource.node.addDependency(ssmParameter);

    return {
      databaseName: dbName,
      databaseUser: dbName,
    };
  }
}
