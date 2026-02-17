#!/bin/bash

# Script to add a new Lambda function to the project
# Usage: ./scripts/add-lambda.sh <lambda-name>
# Example: ./scripts/add-lambda.sh contact-sync

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Get script directory and project root
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Validate input
if [ -z "$1" ]; then
    echo -e "${RED}Error: Lambda name is required${NC}"
    echo "Usage: ./scripts/add-lambda.sh <lambda-name>"
    echo "Example: ./scripts/add-lambda.sh contact-sync"
    exit 1
fi

LAMBDA_NAME="$1"
HANDLER_FILE="$PROJECT_ROOT/lambda/${LAMBDA_NAME}-handler.ts"
WORKFLOW_FILE="$PROJECT_ROOT/.github/workflows/deploy-lambdas.yml"
CDK_CONFIG_FILE="$PROJECT_ROOT/risely-cdk/lib/config/universities.ts"

# Validate lambda name format (lowercase, alphanumeric with hyphens)
if ! [[ "$LAMBDA_NAME" =~ ^[a-z][a-z0-9-]*[a-z0-9]$ ]]; then
    echo -e "${RED}Error: Lambda name must be lowercase, start with a letter, end with a letter/number, and contain only letters, numbers, and hyphens${NC}"
    exit 1
fi

# Check if handler already exists
if [ -f "$HANDLER_FILE" ]; then
    echo -e "${RED}Error: Handler file already exists: ${HANDLER_FILE}${NC}"
    exit 1
fi

echo -e "${GREEN}Adding new Lambda: ${LAMBDA_NAME}${NC}"
echo ""

# 1. Create handler file
echo -e "${YELLOW}1. Creating handler file...${NC}"
cat > "$HANDLER_FILE" << 'EOF'
export const handler = async (event: unknown) => {
  console.log("Hello World!");
  console.log("Event:", JSON.stringify(event, null, 2));

  return {
    statusCode: 200,
    body: "Hello World!",
  };
};
EOF
echo -e "   Created: ${HANDLER_FILE}"

# 2. Update workflow matrix (the default "all" array)
echo -e "${YELLOW}2. Updating workflow matrix...${NC}"
if grep -q "\"${LAMBDA_NAME}\"" "$WORKFLOW_FILE"; then
    echo -e "   ${BLUE}Lambda already exists in matrix, skipping...${NC}"
else
    # Find the last lambda in the matrix array and add the new one
    # The matrix is in format: 'matrix=["test1-lambda","test2-lambda"]'
    LAST_LAMBDA=$(grep -oP 'matrix=\[.*?\]' "$WORKFLOW_FILE" | grep -oP '"[^"]+(?="\])' | tail -1)
    if [ -n "$LAST_LAMBDA" ]; then
        sed -i "s/${LAST_LAMBDA}\"\]/${LAST_LAMBDA}\",\"${LAMBDA_NAME}\"]/" "$WORKFLOW_FILE"
        echo -e "   Updated matrix array"
    else
        echo -e "   ${RED}Could not find matrix array to update${NC}"
    fi
fi

# 3. Update workflow_dispatch options
echo -e "${YELLOW}3. Updating workflow_dispatch options...${NC}"
if grep -q "^                    - ${LAMBDA_NAME}$" "$WORKFLOW_FILE"; then
    echo -e "   ${BLUE}Lambda already exists in options, skipping...${NC}"
else
    # Find the last option in the lambdas choice and add after it
    LAST_OPTION=$(grep -A 20 "Which lambdas to deploy" "$WORKFLOW_FILE" | grep "^                    - " | tail -1 | sed 's/^                    - //')
    if [ -n "$LAST_OPTION" ]; then
        sed -i "/^                    - ${LAST_OPTION}$/a\\                    - ${LAMBDA_NAME}" "$WORKFLOW_FILE"
        echo -e "   Updated workflow_dispatch options"
    else
        echo -e "   ${RED}Could not find options list to update${NC}"
    fi
fi

# 4. Update CDK university config
echo -e "${YELLOW}4. Updating CDK university config...${NC}"

# Check if lambda already exists in config
if grep -q "name: '${LAMBDA_NAME}'" "$CDK_CONFIG_FILE"; then
    echo -e "   ${BLUE}Lambda already exists in CDK config, skipping...${NC}"
else
    # Lambda config to add (with proper indentation)
    LAMBDA_CONFIG="        {
          name: '${LAMBDA_NAME}',
          packageType: 'Image',
          memorySize: 2048,
          timeout: 900,
        },"

    # Check if there's an active (uncommented) lambdas array
    if grep -q "^[[:space:]]*lambdas: \[" "$CDK_CONFIG_FILE"; then
        # lambdas array exists, add to it before the closing ]
        # Find the lambdas array and add the new lambda before ],
        awk -v config="$LAMBDA_CONFIG" '
        /^[[:space:]]*lambdas: \[/ { in_lambdas=1 }
        in_lambdas && /^[[:space:]]*\],/ {
            print config
            in_lambdas=0
        }
        { print }
        ' "$CDK_CONFIG_FILE" > "${CDK_CONFIG_FILE}.tmp" && mv "${CDK_CONFIG_FILE}.tmp" "$CDK_CONFIG_FILE"
        echo -e "   Added lambda to existing lambdas array"
    else
        # No lambdas array, add one after healthCheckPath
        awk -v name="$LAMBDA_NAME" '
        /healthCheckPath:/ {
            print
            print "      lambdas: ["
            print "        {"
            print "          name: \047" name "\047,"
            print "          packageType: \047Image\047,"
            print "          memorySize: 2048,"
            print "          timeout: 900,"
            print "        },"
            print "      ],"
            next
        }
        { print }
        ' "$CDK_CONFIG_FILE" > "${CDK_CONFIG_FILE}.tmp" && mv "${CDK_CONFIG_FILE}.tmp" "$CDK_CONFIG_FILE"
        echo -e "   Created lambdas array with new lambda"
    fi
fi

echo ""
echo -e "${GREEN}Successfully added Lambda: ${LAMBDA_NAME}${NC}"
echo ""
echo -e "${YELLOW}Deployment steps:${NC}"
echo "  1. Implement your logic in: lambda/${LAMBDA_NAME}-handler.ts"
echo "  2. Deploy CDK (creates ECR + Lambda with placeholder):"
echo "     cd risely-cdk && npm install && npm run build && cdk deploy --context environment=dev"
echo "  3. Deploy via GitHub Actions: Run 'Deploy Lambdas' workflow"
echo ""
echo -e "${YELLOW}Optional - Add schedule in risely-cdk/lib/config/universities.ts:${NC}"
echo "  schedules: [{ name: 'daily', scheduleExpression: 'cron(0 10 * * ? *)' }]"
echo ""
