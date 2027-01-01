FROM node:22-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev
COPY . .
ENV NODE_ENV=production PORT=4321 DB_PATH=/app/data/meteo.db
EXPOSE 4321
CMD ["node", "--disable-warning=ExperimentalWarning", "index.js"]
