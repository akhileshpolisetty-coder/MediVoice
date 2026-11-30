FROM node:20-bookworm-slim

WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml tsconfig.json ./
COPY config ./config
COPY apps ./apps
COPY packages ./packages
COPY scripts ./scripts
COPY local-only ./local-only

RUN pnpm install --frozen-lockfile

RUN pnpm build

EXPOSE 3001

CMD ["pnpm", "exec", "next", "start", "apps/web", "-p", "3001", "-H", "0.0.0.0"]
