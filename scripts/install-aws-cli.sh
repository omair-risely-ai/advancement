#!/bin/bash

# Determine processor architecture
ARCH=$(uname -m)

if [[ "$ARCH" == "x86_64" ]]; then
    echo "Running on Intel-based architecture."
    AWS_CLI_URL="https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip"
    SESSION_MANAGER_URL="https://s3.amazonaws.com/session-manager-downloads/plugin/latest/ubuntu_64bit/session-manager-plugin.deb"
elif [[ "$ARCH" == "aarch64" ]]; then
    echo "Running on Apple M1/ARM-based architecture."
    AWS_CLI_URL="https://awscli.amazonaws.com/awscli-exe-linux-aarch64.zip"
    SESSION_MANAGER_URL="https://s3.amazonaws.com/session-manager-downloads/plugin/latest/ubuntu_arm64/session-manager-plugin.deb"
else
    echo "Unsupported architecture: $ARCH"
    exit 1
fi

# Install AWS CLI v2
cd /tmp
echo "Downloading AWS CLI..."
curl "$AWS_CLI_URL" -o "awscliv2.zip"
ls -l
unzip awscliv2.zip
./aws/install
rm -rf awscliv2.zip aws

# Install AWS Session Manager Plugin
echo "Downloading AWS Session Manager Plugin..."
curl "$SESSION_MANAGER_URL" -o "session-manager-plugin.deb"
dpkg -i session-manager-plugin.deb
rm -f session-manager-plugin.deb

echo "Installation complete."
