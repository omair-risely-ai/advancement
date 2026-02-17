#!/bin/bash

echo "Select RDS environment to connect:"
echo "1) Development"
echo "2) Staging"
echo "3) Production"
read -p "Enter your choice (1, 2, or 3): " choice

case $choice in
    1)
        echo "Connecting to Development RDS..."
        aws ssm start-session --target i-0a182b9e1856455ff --document-name AWS-StartPortForwardingSessionToRemoteHost --parameters '{"host":["risely-dev-cluster.cluster-c3s2q4qo8kp7.us-west-2.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["55432"]}'
        ;;
    2)
        echo "Connecting to Staging RDS..."
        aws ssm start-session --target i-0476546b007a0de7e --document-name AWS-StartPortForwardingSessionToRemoteHost --parameters '{"host":["risely-staging-cluster.cluster-c3s2q4qo8kp7.us-west-2.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["55432"]}'
        ;;
    3)
        echo "Connecting to Production RDS..."
        aws ssm start-session --target i-012e8bfb1f94434fb --document-name AWS-StartPortForwardingSessionToRemoteHost --parameters '{"host":["risely-prod-cluster.cluster-c3s2q4qo8kp7.us-west-2.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["55432"]}'
        ;;
    *)
        echo "Invalid choice. Please run the script again and select 1, 2, or 3."
        exit 1
        ;;
esac
