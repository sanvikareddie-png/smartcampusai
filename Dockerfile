# =========================================================
# Stage 1: Build the React + Vite Frontend
# =========================================================
FROM node:20-alpine AS frontend-builder
WORKDIR /app

# Install dependencies first for caching
COPY package*.json ./
RUN npm ci

# Copy configuration files and source code
COPY postcss.config.js tailwind.config.js vite.config.js index.html ./
COPY src/ ./src
COPY public/ ./public

# Build the frontend to the 'dist/' folder
RUN npm run build

# =========================================================
# Stage 2: Create the Python Runtime Environment
# =========================================================
FROM python:3.11-slim AS runner
WORKDIR /app

# Install system dependencies if required
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Install python packages
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend server entrypoint
COPY server.py ./

# Copy compiled frontend static assets from Stage 1
COPY --from=frontend-builder /app/dist ./dist

# Expose port and launch with Uvicorn, binding to the PORT env variable assigned by Render
EXPOSE 8000
CMD uvicorn server:app --host 0.0.0.0 --port ${PORT:-8000}
