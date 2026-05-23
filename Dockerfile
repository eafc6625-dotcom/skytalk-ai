# ---- Build stage ----
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files and install all dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy source files
COPY . .

# Build frontend (Vite) + backend (esbuild)
RUN npm run build

# ---- Production stage ----
FROM node:18-alpine AS runner

WORKDIR /app

# Copy package files and install only production dependencies
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copy built artifacts from builder stage
COPY --from=builder /app/dist ./dist

# Expose the port Cloud Run uses
EXPOSE 8080

# Set production environment
ENV NODE_ENV=production
ENV PORT=8080

# Start the server
CMD ["node", "dist/server.cjs"]
