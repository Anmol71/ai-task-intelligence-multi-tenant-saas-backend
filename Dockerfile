# FROM node:22-alpine AS base
FROM node:22 AS base

# Set working directory
WORKDIR /app

RUN npm install -g pnpm

# Copy dependency files
COPY package.json pnpm-lock.yaml ./

# Install node modules using pnpm
RUN pnpm install --frozen-lockfile

# Copy the rest of the project files
COPY . .

RUN pnpm build

# Expose the app port
EXPOSE 3000

CMD ["node", "dist/main"]
