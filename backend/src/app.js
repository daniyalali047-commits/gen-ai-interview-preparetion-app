import express from 'express';
import authRouter from './routes/authroutes.js';
import interviewRouter from './routes/interview-routes.js';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import mongoose from 'mongoose';
import connectDb from './config/database.js';

const app = express();
const allowedOrigins = [
  'https://gen-ai-frontend.vercel.app',
];
let dbConnectionPromise;

app.use(express.json());
app.use(morgan('dev'));
app.use(cookieParser());
app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));
app.use('/api', async (_req, _res, next) => {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  try {
    dbConnectionPromise ??= connectDb();
    await dbConnectionPromise;
    next();
  } catch (error) {
    next(error);
  } finally {
    dbConnectionPromise = undefined;
  }
});

app.use('/api/interview', interviewRouter);
app.use('/api/auth', authRouter);

export default app;