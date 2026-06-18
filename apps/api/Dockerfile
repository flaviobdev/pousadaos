# syntax=docker/dockerfile:1
#
# Build from the monorepo root:
#   docker build -f apps/api/Dockerfile -t saas-turismo-api .

FROM node:24-alpine AS base

FROM base AS builder
WORKDIR /app
RUN npm install -g turbo
COPY . .
RUN turbo prune api --docker

FROM base AS installer
WORKDIR /app
COPY --from=builder /app/out/json/ .
# --ignore-scripts: schema.prisma isn't copied in yet at this point (only
# package.json manifests are, via turbo prune), so apps/api's "postinstall"
# (prisma generate) would fail here. Run it explicitly below once the full
# source is in place instead.
RUN npm install --ignore-scripts
COPY --from=builder /app/out/full/ .
RUN npx prisma generate --schema apps/api/prisma/schema.prisma
RUN npx turbo build --filter=api...

FROM base AS runner
WORKDIR /app
RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nestjs

COPY --from=installer --chown=nestjs:nodejs /app .

USER nestjs
WORKDIR /app/apps/api
EXPOSE 4000
ENV NODE_ENV=production
ENV PORT=4000

CMD ["node", "dist/main.js"]
