import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

const app = express();

app.use(express.json());

app.use(cookieParser(process.env.COOKIE_SECRET));

app.use('/api', routes);

export default app;
