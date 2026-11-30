# syntax=docker/dockerfile:1
# Build from the repository root (the docs pages are bundled from ../docs):
#   docker build -f web-app/Dockerfile -t chirp-shot .

FROM node:26-slim AS build
WORKDIR /repo/web-app
COPY web-app/package.json web-app/package-lock.json web-app/.npmrc ./
RUN npm ci
COPY docs /repo/docs
COPY web-app ./
RUN npm run build && npm prune --omit=dev

FROM node:26-slim
ENV NODE_ENV=production \
    DATA_DIR=/app/data \
    PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /repo/web-app/package.json ./
COPY --from=build --chown=node:node /repo/web-app/node_modules ./node_modules
COPY --from=build --chown=node:node /repo/web-app/dist ./dist
COPY --from=build --chown=node:node /repo/web-app/src/server ./src/server
COPY --from=build --chown=node:node /repo/web-app/src/scripts ./src/scripts
COPY --from=build --chown=node:node /repo/web-app/src/shared ./src/shared
RUN mkdir -p /app/data && chown node:node /app/data
USER node
VOLUME ["/app/data"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/api/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"
CMD ["node_modules/.bin/tsx", "src/server/main.ts"]
