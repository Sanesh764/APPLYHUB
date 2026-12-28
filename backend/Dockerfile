# ==============================================================================
# ApplyHub Backend Dockerfile (Node.js 20 Alpine)
# ==============================================================================
FROM node:20-alpine AS base

# Install curl for container healthchecks
RUN apk add --no-cache curl

WORKDIR /app

# Set environment
ENV NODE_ENV=production

# Copy package descriptors for layer caching
COPY package*.json ./

# Install production dependencies cleanly
RUN npm ci --omit=dev && npm cache clean --force

# Copy application code
COPY . .

# Ensure logs and uploads directories exist with proper node permissions
RUN mkdir -p logs uploads && chown -R node:node /app

# Switch to non-root user
USER node

# Expose port
EXPOSE 8080

# Healthcheck against our system health endpoint
HEALTHCHECK --interval=20s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:8080/api/v1/system/health || exit 1

# Start the application
CMD ["node", "server.js"]
