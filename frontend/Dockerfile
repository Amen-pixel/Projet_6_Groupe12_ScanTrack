FROM node:22-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Build de production (les URLs publiques sont résolues au runtime :
# BACKEND_URL pour le proxy preview, origine du frontend pour les liens /r par défaut)
RUN npm run build

EXPOSE 4173
CMD ["sh", "-c", "npm run preview -- --host 0.0.0.0 --port ${PORT:-4173}"]
