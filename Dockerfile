# syntax=docker/dockerfile:1

# * Ordered from least to most often changed, so an edit rebuilds only its own layer and the ones after it.

FROM node:26.13.1-alpine3.24 AS base
ENV CI=1
# * pnpm's recommended Docker setup, see https://pnpm.io/docker. Keep the tag equal to packageManager in package.json, or pnpm downloads that version on every run.
COPY --from=ghcr.io/pnpm/pnpm:12.23.0-alpine --chown=0:0 /opt/pnpm /opt/pnpm
RUN for bin in pnpm pn pnpx pnx; do ln -s "/opt/pnpm/$bin" "/usr/local/bin/$bin"; done
WORKDIR /app

# * pnpm fetch reads only the lockfile, so a package.json edit reruns only the short install below, see https://pnpm.io/cli/fetch
# * The pnpm-cache mount keeps registry metadata between builds, so pnpm doesn't request it again to verify the lockfile.
FROM base AS fetch
COPY pnpm-workspace.yaml pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    --mount=type=cache,id=pnpm-cache,target=/root/.cache/pnpm \
    pnpm fetch

# * The postinstall script runs prisma generate, so the schema and its config have to be here before the install.
# * DATABASE_URL only satisfies prisma.config.ts. Nothing connects to it.
# ! --prefer-offline, not --offline: `docker builder prune` can drop the store mount while the fetch layer stays cached.
FROM fetch AS deps
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build \
    HUSKY=0
COPY package.json tsconfig.json prisma.config.ts ./
COPY prisma/schema.prisma ./prisma/
RUN --mount=type=cache,id=pnpm-store,target=/root/.local/share/pnpm/store \
    --mount=type=cache,id=pnpm-cache,target=/root/.cache/pnpm \
    pnpm install --frozen-lockfile --prefer-offline

# * Applies migrations and seeds the guest list. It keeps the dev dependencies, because prisma and tsx are dev dependencies.
FROM deps AS migrate
RUN apk add --no-cache openssl
COPY prisma ./prisma
COPY src ./src
CMD ["sh", "-c", "pnpm db:deploy && pnpm db:seed"]

# * The cache mount keeps .next/cache between builds, so Next.js reuses its compiled output for unchanged files.
FROM deps AS builder
COPY next.config.ts postcss.config.mjs ./
COPY public ./public
COPY src ./src
RUN --mount=type=cache,id=next-cache,target=/app/.next/cache \
    pnpm build

FROM node:26.13.1-alpine3.24 AS runner
WORKDIR /app
ENV NODE_ENV=production \
    HOSTNAME=0.0.0.0 \
    PORT=3000
RUN addgroup -g 1001 -S nodejs && adduser -S -G nodejs -u 1001 nextjs
COPY --chown=nextjs:nodejs --from=builder /app/public ./public
COPY --chown=nextjs:nodejs --from=builder /app/.next/standalone ./
COPY --chown=nextjs:nodejs --from=builder /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
