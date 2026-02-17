# CDK Test Suite

This directory contains comprehensive tests for the Risely CDK infrastructure.

## Test Structure

```
tests/
├── constructs/          # Unit tests for CDK constructs
│   └── university-ecs-module.test.ts
├── stacks/             # Tests for CDK stacks
│   └── main-stack.test.ts
├── integration/        # End-to-end integration tests
│   └── full-stack.test.ts
└── fixtures/           # Reusable test data and configurations
    └── test-configs.ts
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (auto-rerun on file changes)
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run only unit tests (constructs + stacks)
npm run test:unit

# Run only integration tests
npm run test:integration

# Run tests in CI mode (optimized for CI/CD)
npm run test:ci
```

## Test Coverage

Current coverage (as of 2026-01-07):

| Metric     | Coverage |
| ---------- | -------- |
| Statements | 94.14%   |
| Branches   | 83.68%   |
| Functions  | 100%     |
| Lines      | 94.11%   |

### Coverage by File

- `lib/main-stack.ts`: 84.09%
- `lib/constructs/university-ecs-module.ts`: 96.89%

## Test Categories

### Unit Tests (constructs/)

**`university-ecs-module.test.ts`** - Tests for the UniversityEcsModule construct (35+ tests):

- ✅ Input validation (`validateProps()` method)
- ✅ ALB priority calculation (auto-assignment, sorting, manual override)
- ✅ Resource creation (ECS, ECR, KMS, ALB, Route53, SSM)
- ✅ Lambda function provisioning (Image and Zip types)
- ✅ Security group configuration
- ✅ Auto-scaling policies
- ✅ CloudWatch log groups
- ✅ Module outputs structure

### Stack Tests (stacks/)

**`main-stack.test.ts`** - Tests for the main CDK stack (20+ tests):

- ✅ Stack creation and initialization
- ✅ Context value validation (placeholder detection)
- ✅ VPC lookup and fallback behavior
- ✅ Environment-specific configuration (dev/staging/prod)
- ✅ CloudFormation template snapshots
- ✅ Resource tagging
- ✅ Lambda configuration
- ✅ CloudFormation outputs

### Integration Tests (integration/)

**`full-stack.test.ts`** - End-to-end integration tests (15+ tests):

- ✅ Complete infrastructure synthesis
- ✅ Resource dependencies and relationships
- ✅ Networking configuration (ALB, Route53, Security Groups)
- ✅ Encryption setup (KMS)
- ✅ IAM roles and policies
- ✅ CloudWatch logging
- ✅ Template validation (resource limits, unique IDs)
- ✅ Cost optimization features

## Test Fixtures

**`test-configs.ts`** - Reusable test data including:

- Mock VPC, ALB, and Route53 configurations
- Valid and invalid university configurations
- Lambda configurations (Image and Zip types)
- Complete module props for different scenarios

## Writing New Tests

### Example: Adding a Unit Test

```typescript
import { Template } from 'aws-cdk-lib/assertions';
import { UniversityEcsModule } from '../../lib/constructs/university-ecs-module';
import { validModuleProps } from '../fixtures/test-configs';

test('should create new resource', () => {
  const module = new UniversityEcsModule(stack, 'TestModule', validModuleProps);
  const template = Template.fromStack(stack);

  template.hasResourceProperties('AWS::YourResource::Type', {
    PropertyName: 'expected-value',
  });
});
```

### Example: Adding an Integration Test

```typescript
test('should verify end-to-end behavior', () => {
  const stack = new RiselyCdkStack(app, 'TestStack', {...});
  const template = Template.fromStack(stack);

  // Verify multiple resources work together
  const resources = template.findResources('AWS::ResourceType');
  expect(Object.keys(resources).length).toBeGreaterThan(0);
});
```

## Snapshot Testing

Snapshot tests capture the CloudFormation template and detect unintended changes:

```typescript
test('should match snapshot', () => {
  const template = Template.fromStack(stack);
  expect(template.toJSON()).toMatchSnapshot();
});
```

To update snapshots when changes are intentional:

```bash
npm test -- -u
```

## Best Practices

1. **Use descriptive test names** - Test names should clearly describe what is being tested
2. **Test behavior, not implementation** - Focus on what the code does, not how it does it
3. **Use fixtures for test data** - Keep test data in `fixtures/` for reusability
4. **Mock external dependencies** - Use CDK's built-in mocking for AWS resources
5. **Test both success and failure cases** - Include validation error tests
6. **Keep tests fast** - Unit tests should run quickly; integration tests can be slower
7. **Maintain high coverage** - Aim for >90% statement coverage

## Continuous Integration

The test suite is designed to run in CI/CD pipelines:

```yaml
# Example GitHub Actions workflow
- name: Run tests
  run: npm run test:ci
```

The `test:ci` script runs tests with:

- Code coverage reporting
- Limited worker threads for CI environments
- CI-optimized output format

## Troubleshooting

### Tests failing locally but passing in CI

- Ensure you have the latest dependencies: `npm ci`
- Clear Jest cache: `npx jest --clearCache`
- Check Node.js version matches CI environment

### Snapshot tests failing

- Review the snapshot diff carefully
- If changes are intentional, update snapshots: `npm test -- -u`
- Commit updated snapshots with your changes

### Coverage not meeting threshold

- Run `npm run test:coverage` to see detailed coverage report
- Open `coverage/lcov-report/index.html` in browser for visual coverage
- Add tests for uncovered lines

## Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [AWS CDK Testing Guide](https://docs.aws.amazon.com/cdk/v2/guide/testing.html)
- [CDK Assertions Library](https://docs.aws.amazon.com/cdk/api/v2/docs/aws-cdk-lib.assertions-readme.html)
