#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { RiselyCdkStack } from '../lib/main-stack';
import { UNIVERSITY_NAME } from '../lib/config/universities';
import * as fs from 'fs';
import * as path from 'path';

/**
 * CDK Application Entry Point
 *
 * This file bootstraps the CDK application and instantiates the main stack.
 * Environment and account information can be provided via:
 * - Environment variables (CDK_DEFAULT_ACCOUNT, CDK_DEFAULT_REGION)
 * - Context variables in cdk.json
 * - Command line: cdk deploy --context environment=prod
 */

const app = new cdk.App();

// Get environment from context or default to 'dev'
const environment = app.node.tryGetContext('environment') || process.env.ENVIRONMENT || 'dev';

// Load environment-specific context file
const contextFilePath = path.join(__dirname, '..', `cdk.context.${environment}.json`);

if (fs.existsSync(contextFilePath)) {
  const envContext = JSON.parse(fs.readFileSync(contextFilePath, 'utf8'));
  // Merge environment-specific context into the app context
  Object.keys(envContext).forEach(key => {
    app.node.setContext(key, envContext[key]);
  });
  console.log(`✓ Loaded context from ${contextFilePath}`);
} else {
  console.warn(`⚠️  Context file not found: ${contextFilePath}`);
}

// Get AWS account and region
const account = process.env.CDK_DEFAULT_ACCOUNT || process.env.AWS_ACCOUNT_ID;
const region = process.env.CDK_DEFAULT_REGION || process.env.AWS_REGION;

// Create the main stack
// Stack name format: {university}-{environment} (e.g., westmont-prod, uok-staging)
new RiselyCdkStack(app, `RiselyCDK-${UNIVERSITY_NAME}-${environment}`, {
  env: {
    account: account,
    region: region,
  },
  description: `Risely Infrastructure Stack for ${UNIVERSITY_NAME} (${environment})`,
  tags: {
    Environment: environment,
    University: UNIVERSITY_NAME,
    Project: 'Risely',
    ManagedBy: 'CDK',
  },
});

app.synth();
