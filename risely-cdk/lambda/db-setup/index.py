"""
Database Setup Lambda for CDK Custom Resource

This Lambda creates a PostgreSQL database and user in RDS during CDK deployment.
It stores the credentials in Secrets Manager and SSM Parameter Store.

When using CDK's Provider construct, the handler should return a dict with:
- PhysicalResourceId: Unique ID for the resource
- Data: Dict of output values
- NoEcho: Optional, whether to mask output values

The Provider handles CloudFormation responses automatically.
"""

import json
import logging
import secrets
import string
import boto3
import psycopg2
from psycopg2 import sql

# Configure logging
logger = logging.getLogger()
logger.setLevel(logging.INFO)

# AWS clients
secrets_client = boto3.client('secretsmanager')
ssm_client = boto3.client('ssm')


def generate_password(length: int = 24) -> str:
    """Generate a secure random password with letters and numbers only."""
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))


def get_master_credentials(secret_arn: str) -> dict:
    """Retrieve master database credentials from Secrets Manager."""
    logger.info(f"Fetching master credentials from: {secret_arn}")
    response = secrets_client.get_secret_value(SecretId=secret_arn)
    return json.loads(response['SecretString'])


def update_university_secret(secret_arn: str, credentials: dict) -> None:
    """Update the university secret with database credentials."""
    logger.info(f"Updating university secret: {secret_arn}")

    # Get existing secret value (if any) and merge
    try:
        existing = secrets_client.get_secret_value(SecretId=secret_arn)
        existing_value = json.loads(existing.get('SecretString', '{}'))
    except Exception:
        existing_value = {}

    # Merge new credentials with existing
    merged = {**existing_value, **credentials}

    secrets_client.put_secret_value(
        SecretId=secret_arn,
        SecretString=json.dumps(merged)
    )
    logger.info("University secret updated successfully")


def update_ssm_parameter(parameter_name: str, database_url: str, kms_key_id: str = None) -> None:
    """Update the SSM parameter with the DATABASE_URL."""
    logger.info(f"Updating SSM parameter: {parameter_name}")
    params = {
        'Name': parameter_name,
        'Value': database_url,
        'Type': 'SecureString',
        'Overwrite': True
    }
    if kms_key_id:
        params['KeyId'] = kms_key_id
        logger.info(f"Using KMS key: {kms_key_id}")
    
    ssm_client.put_parameter(**params)
    logger.info("SSM parameter updated successfully")


def check_database_exists(cursor, db_name: str) -> bool:
    """Check if a database already exists."""
    cursor.execute(
        "SELECT 1 FROM pg_database WHERE datname = %s",
        (db_name,)
    )
    return cursor.fetchone() is not None


def check_user_exists(cursor, username: str) -> bool:
    """Check if a user already exists."""
    cursor.execute(
        "SELECT 1 FROM pg_roles WHERE rolname = %s",
        (username,)
    )
    return cursor.fetchone() is not None


def check_database_and_user_exist(
    host: str,
    master_user: str,
    master_password: str,
    db_name: str,
    db_user: str
) -> bool:
    """
    Check if both database and user already exist.
    Returns True if both exist, False otherwise.
    """
    logger.info(f"Checking if database '{db_name}' and user '{db_user}' exist")

    conn = psycopg2.connect(
        host=host,
        port=5432,
        user=master_user,
        password=master_password,
        database='postgres'
    )
    conn.autocommit = True
    cursor = conn.cursor()

    try:
        db_exists = check_database_exists(cursor, db_name)
        user_exists = check_user_exists(cursor, db_user)

        if db_exists and user_exists:
            logger.info(f"Database '{db_name}' and user '{db_user}' already exist")
            return True

        logger.info(f"Database exists: {db_exists}, User exists: {user_exists}")
        return False

    finally:
        cursor.close()
        conn.close()


def create_database_and_user(
    host: str,
    master_user: str,
    master_password: str,
    db_name: str,
    db_user: str,
    db_password: str
) -> None:
    """
    Create database and user in PostgreSQL.
    """
    logger.info(f"Connecting to RDS host: {host}")

    # Connect to postgres database for admin operations
    conn = psycopg2.connect(
        host=host,
        port=5432,
        user=master_user,
        password=master_password,
        database='postgres'
    )
    conn.autocommit = True
    cursor = conn.cursor()

    try:
        # Create user if not exists
        if check_user_exists(cursor, db_user):
            logger.info(f"User '{db_user}' already exists, updating password")
            cursor.execute(
                sql.SQL("ALTER USER {} WITH PASSWORD %s").format(
                    sql.Identifier(db_user)
                ),
                (db_password,)
            )
        else:
            logger.info(f"Creating user: {db_user}")
            cursor.execute(
                sql.SQL("CREATE USER {} WITH LOGIN PASSWORD %s").format(
                    sql.Identifier(db_user)
                ),
                (db_password,)
            )

        # Grant rds_superuser role to the user
        logger.info(f"Granting rds_superuser role to: {db_user}")
        cursor.execute(
            sql.SQL("GRANT rds_superuser TO {}").format(
                sql.Identifier(db_user)
            )
        )

        # Create database if not exists
        if check_database_exists(cursor, db_name):
            logger.info(f"Database '{db_name}' already exists")
        else:
            logger.info(f"Creating database: {db_name}")
            cursor.execute(
                sql.SQL("CREATE DATABASE {}").format(
                    sql.Identifier(db_name)
                )
            )

        # Set ownership
        logger.info(f"Setting database owner to: {db_user}")
        cursor.execute(
            sql.SQL("ALTER DATABASE {} OWNER TO {}").format(
                sql.Identifier(db_name),
                sql.Identifier(db_user)
            )
        )

        logger.info("Database and user setup completed successfully")

    finally:
        cursor.close()
        conn.close()


def drop_database_and_user(
    host: str,
    master_user: str,
    master_password: str,
    db_name: str,
    db_user: str
) -> None:
    """Drop database and user from PostgreSQL."""
    logger.info(f"Dropping database and user: {db_name}, {db_user}")

    conn = psycopg2.connect(
        host=host,
        port=5432,
        user=master_user,
        password=master_password,
        database='postgres'
    )
    conn.autocommit = True
    cursor = conn.cursor()

    try:
        # Terminate existing connections
        cursor.execute(
            sql.SQL("""
                SELECT pg_terminate_backend(pid)
                FROM pg_stat_activity
                WHERE datname = %s AND pid <> pg_backend_pid()
            """),
            (db_name,)
        )

        # Drop database if exists
        if check_database_exists(cursor, db_name):
            logger.info(f"Dropping database: {db_name}")
            cursor.execute(
                sql.SQL("DROP DATABASE {}").format(
                    sql.Identifier(db_name)
                )
            )

        # Drop user if exists
        if check_user_exists(cursor, db_user):
            logger.info(f"Dropping user: {db_user}")
            cursor.execute(
                sql.SQL("DROP USER {}").format(
                    sql.Identifier(db_user)
                )
            )

        logger.info("Database and user dropped successfully")

    finally:
        cursor.close()
        conn.close()


def handler(event, context):
    """
    CDK Custom Resource handler using Provider pattern.

    Expected ResourceProperties:
    - universityName: Name of the university (e.g., 'westmont')
    - environment: Environment name (e.g., 'dev', 'staging', 'prod')
    - rdsHost: RDS cluster endpoint
    - rdsMasterSecretArn: ARN of the RDS master credentials secret
    - targetSecretArn: ARN of the university secret to update
    - targetSsmParameterName: Name of the SSM parameter to update
    - dropOnDelete: (optional) Whether to drop database on stack deletion

    Returns:
    - PhysicalResourceId: Unique identifier for the resource
    - Data: Dict with DatabaseName and DatabaseUser
    """
    logger.info(f"Received event: {json.dumps(event)}")

    request_type = event['RequestType']
    props = event['ResourceProperties']

    university_name = props['universityName']
    environment = props['environment']
    rds_host = props['rdsHost']
    master_secret_arn = props['rdsMasterSecretArn']
    target_secret_arn = props['targetSecretArn']
    target_ssm_param = props['targetSsmParameterName']
    kms_key_id = props.get('kmsKeyId')
    drop_on_delete = props.get('dropOnDelete', 'false').lower() == 'true'

    # Database and user name: {university}_{env}
    db_name = f"{university_name}_{environment}"
    db_user = db_name

    physical_resource_id = f"{university_name}-{environment}-db-setup"

    try:
        if request_type == 'Create':
            logger.info(f"CREATE: Setting up database for {db_name}")

            # Get master credentials
            master_creds = get_master_credentials(master_secret_arn)
            master_user = master_creds.get('username')
            master_password = master_creds.get('password')

            # Check if database and user already exist
            if check_database_and_user_exist(
                host=rds_host,
                master_user=master_user,
                master_password=master_password,
                db_name=db_name,
                db_user=db_user
            ):
                logger.info(
                    f"CREATE: Database '{db_name}' and user '{db_user}' already exist. "
                    "Skipping creation and credential update to preserve existing credentials."
                )
                return {
                    'PhysicalResourceId': physical_resource_id,
                    'Data': {
                        'DatabaseName': db_name,
                        'DatabaseUser': db_user
                    }
                }

            # Generate new password for university database user
            db_password = generate_password(24)

            # Create database and user
            create_database_and_user(
                host=rds_host,
                master_user=master_user,
                master_password=master_password,
                db_name=db_name,
                db_user=db_user,
                db_password=db_password
            )

            # Build DATABASE_URL
            database_url = f"postgres://{db_user}:{db_password}@{rds_host}:5432/{db_name}"

            # Update university secret with DATABASE_URL only
            update_university_secret(target_secret_arn, {
                'DATABASE_URL': database_url
            })

            # Update SSM parameter with DATABASE_URL= prefix
            update_ssm_parameter(target_ssm_param, f"DATABASE_URL={database_url}", kms_key_id)

            logger.info(f"CREATE: Successfully set up database for {db_name}")

            return {
                'PhysicalResourceId': physical_resource_id,
                'Data': {
                    'DatabaseName': db_name,
                    'DatabaseUser': db_user
                }
            }

        elif request_type == 'Update':
            logger.info(f"UPDATE: No action needed for {db_name} (idempotent)")

            return {
                'PhysicalResourceId': physical_resource_id,
                'Data': {
                    'DatabaseName': db_name,
                    'DatabaseUser': db_user
                }
            }

        elif request_type == 'Delete':
            if drop_on_delete:
                logger.info(f"DELETE: Dropping database {db_name}")
                master_creds = get_master_credentials(master_secret_arn)
                drop_database_and_user(
                    host=rds_host,
                    master_user=master_creds.get('username'),
                    master_password=master_creds.get('password'),
                    db_name=db_name,
                    db_user=db_user
                )
            else:
                logger.info(f"DELETE: Skipping database drop for {db_name} (dropOnDelete=false)")

            return {
                'PhysicalResourceId': physical_resource_id
            }

    except Exception as e:
        logger.error(f"Error: {str(e)}", exc_info=True)
        raise e
