FROM public.ecr.aws/lambda/nodejs:20

ARG HANDLER_NAME=test1-handler

# Copy package files
COPY package*.json ${LAMBDA_TASK_ROOT}/

# Install dependencies
RUN npm ci --only=production

# Copy compiled JavaScript
COPY dist/ ${LAMBDA_TASK_ROOT}/dist/

# Copy selected handler to standard location
RUN cp ${LAMBDA_TASK_ROOT}/dist/${HANDLER_NAME}.js ${LAMBDA_TASK_ROOT}/dist/index.js

# Set the CMD to the handler
CMD ["dist/index.handler"]
