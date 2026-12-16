FROM node:20-bookworm

RUN corepack enable && corepack prepare pnpm@10.28.2 --activate

WORKDIR /app
