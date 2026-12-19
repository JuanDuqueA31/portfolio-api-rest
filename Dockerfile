
FROM node:24-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma

RUN mkdir -p ./src/config
COPY src/config/prisma.ts ./src/config/prisma.ts

RUN npx prisma generate

COPY tsconfig.json ./
COPY src ./src

RUN npm run build && chown -R node:node /app

USER node

EXPOSE 3000

CMD ["npm", "start"]
