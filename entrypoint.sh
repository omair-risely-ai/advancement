#!/bin/sh
set -e

echo "Loading environment variables..."
echo "$ENV_RAW" > /tmp/env && set -o allexport && . /tmp/env && set +o allexport
echo 'echo "$ENV_RAW" > /tmp/env && set -o allexport && . /tmp/env && set +o allexport' >> ~/.bashrc
echo "Environment variables loaded successfully."

exec node server.js
