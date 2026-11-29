# Build the NestJS app, then copy only the compiled files into a smaller image.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json nest-cli.json ./
COPY src ./src
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
# Render sends HTTP traffic to 0.0.0.0 and sets PORT (default 10000).
# The app must listen on that host and port. See src/main.ts.
ENV PORT=10000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
EXPOSE 10000
CMD ["node", "dist/main.js"]
