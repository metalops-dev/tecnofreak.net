# syntax=docker/dockerfile:1
# Next.js is built in CI; the compiled .next directory is supplied as build context.
FROM node:26.15.1-bookworm-slim AS base
WORKDIR /app

FROM base AS dependencies
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,target=/pnpm/store \
    npm install -g pnpm@12.28.0 && pnpm install --frozen-lockfile --prod --store-dir=/pnpm/store

# Public site, admin and API. Ships only the node_modules Next traced into the
# standalone bundle instead of the whole dependency tree.
FROM base AS runtime
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS=--no-deprecation
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --chown=node:node .next/standalone ./
COPY --chown=node:node .next/static ./.next/static
COPY --chown=node:node public ./public

USER 1000:1000
EXPOSE 3000
CMD ["node", "server.js"]

# One-shot `payload migrate` runner for deploys. Needs the Payload CLI and the
# config sources, which the standalone trace does not include.
FROM base AS migrate
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS=--no-deprecation

COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY src ./src
COPY scripts ./scripts
COPY next.config.ts ./
COPY config ./config
COPY tsconfig.json ./

USER 1000:1000
CMD ["./node_modules/.bin/payload", "migrate"]
