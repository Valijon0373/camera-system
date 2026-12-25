FROM node:20-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg ca-certificates python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production
ENV PORT=5000
ENV HOST=0.0.0.0
ENV DB_PATH=/data/database.sqlite

RUN mkdir -p /data

EXPOSE 5000

CMD ["node", "server.js"]
