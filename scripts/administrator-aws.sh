#!/bin/bash

# Define variables
SSO_SESSION_NAME="ADMINISTRATOR"
SSO_START_URL="https://risely.awsapps.com/start/"
SSO_REGION="us-west-2"
AWS_ACCOUNT_ID="075343201918"
AWS_ROLE_NAME="AdministratorAccess"
DEFAULT_REGION="us-west-2"
CLI_OUTPUT_FORMAT="json"
PROFILE_NAME="default"
AWS_CONFIG_FILE="$HOME/.aws/config"

# Ensure the AWS config directory exists
mkdir -p ~/.aws

# Append the [default] profile configuration
cat <<EOL > $AWS_CONFIG_FILE

[profile $PROFILE_NAME]
sso_session = $SSO_SESSION_NAME
sso_account_id = $AWS_ACCOUNT_ID
sso_role_name = $AWS_ROLE_NAME
region = $DEFAULT_REGION
output = $CLI_OUTPUT_FORMAT
cli_pager =

[sso-session $SSO_SESSION_NAME]
sso_start_url = $SSO_START_URL
sso_region = $SSO_REGION
sso_registration_scopes = sso:account:access
EOL

# Ensure correct file permissions
chmod 600 $AWS_CONFIG_FILE

# Login to AWS SSO
aws sso login --profile $PROFILE_NAME

echo "AWS SSO configuration completed successfully!"
