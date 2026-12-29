FROM node:24-alpine

WORKDIR /app

# Dependencias
COPY package.json package-lock.json ./
RUN npm ci

# Prisma schema
COPY prisma ./prisma

# Generar Prisma Client
RUN npx prisma generate

# Configuración TypeScript
COPY tsconfig.json ./

# Código fuente
COPY src ./src

# Compilar y ajustar permisos
RUN npm run build && chown -R node:node /app

# Ejecutar como usuario no privilegiado
USER node

EXPOSE 3000

CMD ["npm", "start"]