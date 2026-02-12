# Stage 1: Builder
FROM node:18-alpine as builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:18-alpine
WORKDIR /app
# Create the data directory for persistent storage
RUN mkdir -p /app/data

# Copy package.json and install only production dependencies
COPY package*.json ./
RUN npm install --production

# Copy backend server code
COPY server.js .

# Copy built frontend assets from builder stage
COPY --from=builder /app/dist ./dist

# Expose the application port
EXPOSE 3000

# Start the server
CMD ["node", "server.js"]
