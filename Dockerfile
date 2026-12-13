# syntax=docker/dockerfile:1
# Next.js is built in CI; the compiled .next directory is supplied as build context.
FROM node:26.15.0-bookworm-slim AS base
WORKDIR /app

FROM base AS dependencies
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,target=/pnpm/store \
    npm install -g pnpm@12.28.0 && pnpm install --frozen-lockfile --prod --store-dir=/pnpm/store

FROM base AS runtime
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_OPTIONS=--no-deprecation

COPY --from=dependencies /app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY --chown=node:node .next ./.next
COPY --chown=node:node public ./public
COPY src ./src
COPY scripts ./scripts
COPY next.config.ts ./
COPY redirects.ts ./
COPY tsconfig.json ./

USER 1000:1000
EXPOSE 3000
CMD ["./node_modules/.bin/next", "start"]
