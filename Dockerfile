# Stage 1: Dev Environment (Vite HMR + API)
FROM node:22-alpine AS dev
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5173 3001
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# Stage 2: Build Frontend Static Bundle
FROM dev AS build
RUN npm run build

# Stage 3: Single-Container Production Runtime (Static + SQLite API)
FROM node:22-alpine AS prod
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY ./server ./server
ENV NODE_ENV=production
ENV PORT=3001
EXPOSE 3001
CMD ["node", "server/index.mjs"]
