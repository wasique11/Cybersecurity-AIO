# syntax=docker/dockerfile:1

# ---- Build stage: install dependencies and produce the static site ----
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# ---- Runtime stage: unprivileged nginx serving static files ----
FROM nginxinc/nginx-unprivileged:1.29-alpine AS runtime

# The port nginx listens on inside the container. Platforms that inject PORT
# (for example Vercel) override this at runtime.
ENV PORT=8080

COPY --chown=101:101 docker/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build --chown=101:101 /app/dist /usr/share/nginx/html

USER 101
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/healthz" || exit 1
