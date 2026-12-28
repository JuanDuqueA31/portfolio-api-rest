import express from 'express';
import cors from 'cors';

import cookieParser from 'cookie-parser';
import { zodErrorMapper } from './infrastructure/http/errors/mappers/zod.mapper.js';
import { jsonSyntaxErrorMapper } from './infrastructure/http/errors/mappers/json-syntax.mapper.js';
import { prismaErrorMapper } from './infrastructure/http/errors/mappers/prisma.mapper.js';
import { authErrorMappers } from './modules/auth/presentation/errors/auth.error.js';

const app = express();

app.use(express.json());

app.use(cookieParser(process.env.COOKIE_SECRET));

app.use('/api', routes);

const mappers = [...authErrorMappers, zodErrorMapper, jsonSyntaxErrorMapper, prismaErrorMapper];

export default app;
