import { UniversityConfig } from '../interfaces/university-config';

/**
 * Placeholder names that should be replaced with actual university names
 */
const PLACEHOLDER_NAMES = [
  'sample',
  'example',
  'test',
  'placeholder',
  'your-university',
  'my-university',
];

/**
 * Validates that university names are not placeholders
 * @throws Error if any university name appears to be a placeholder
 */
function validateUniversityNames(configs: Record<string, UniversityConfig>): void {
  for (const [key, config] of Object.entries(configs)) {
    const nameLower = config.name.toLowerCase();
    if (
      PLACEHOLDER_NAMES.includes(nameLower) ||
      nameLower.includes('sample') ||
      nameLower.includes('example')
    ) {
      throw new Error(
        `\n` +
          `════════════════════════════════════════════════════════════════════\n` +
          `  ⚠️  PLACEHOLDER UNIVERSITY NAME DETECTED\n` +
          `════════════════════════════════════════════════════════════════════\n` +
          `\n` +
          `  University key: '${key}'\n` +
          `  University name: '${config.name}'\n` +
          `\n` +
          `  Please update UNIVERSITY_NAME in lib/config/universities.ts\n` +
          `  with the actual university name (e.g., 'westmont', 'stanford').\n` +
          `\n` +
          `════════════════════════════════════════════════════════════════════\n`
      );
    }
  }
}

/**
 * University name - used in stack naming and resource prefixes.
 * Change this when setting up CDK for a new university.
 */
export const UNIVERSITY_NAME = 'adelphi';

/**
 * University configurations for all tenants.
 *
 * To add a new university:
 * 1. Add a new entry to the object below
 * 2. Run `cdk deploy` to provision the infrastructure
 *
 * @param environment - The deployment environment (dev, staging, prod)
 * @returns Record of university configurations keyed by university identifier
 */
export function getUniversityConfigs(environment: string): Record<string, UniversityConfig> {
  const configs: Record<string, UniversityConfig> = {
    [UNIVERSITY_NAME]: {
      name: UNIVERSITY_NAME,
      dnsName: `${UNIVERSITY_NAME}.${environment}.risely.ai`,
      memory: 2048,
      cpu: 1024,
      desiredCount: environment === 'prod' ? 1 : 1,
      minTaskCount: environment === 'prod' ? 1 : 1,
      maxTaskCount: environment === 'prod' ? 10 : 1,
      environmentVars: {
        ENVIRONMENT: environment,
      },
      containerPort: 3000,
      healthCheckPath: '/',
      lambdas: [
        // {
        //   name: 'default-sync',
        //   packageType: 'Image',
        //   memorySize: 2048,
        //   timeout: 900,
        //   // schedules: [
        //   //     //   {
        //   //     //     name: 'trellis',
        //   //     //     scheduleExpression: 'cron(0 12 * * ? *)', // Daily at 4AM PST
        //   //     //     input: { syncType: 'trellis', dryRun: false },
        //   //     //   },
        //   //     //   {
        //   //     //     name: 'daily-batch',
        //   //     //     scheduleExpression: 'cron(0 18 * * ? *)', // Daily at 6 PM UTC
        //   //     //   //  input: { syncType: 'batch', dryRun: false },
        //   //     //   },
        //   //     // ],
        //   //     environmentVars: {
        //   //     },
        // },
      ],
    },
  };

  // Validate university names before returning
  validateUniversityNames(configs);

  return configs;
}
