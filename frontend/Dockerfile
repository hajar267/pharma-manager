# ────────────────────────────────────────────────────────────────
# Stage 1 – build the React/Vite app
# ────────────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

# In Docker, nginx proxies /api → backend container, so we use a relative path
ARG VITE_API_URL=/api/v1/
ENV VITE_API_URL=$VITE_API_URL

WORKDIR /app

# Install dependencies first (layer-cached unless package.json changes)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# ────────────────────────────────────────────────────────────────
# Stage 2 – serve the built assets with nginx
# ────────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS runner

# Copy built assets from builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Custom nginx config (handles SPA routing + proxies /api to backend)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
