import express from 'express';
import authRouter from './routes/authroutes.js';
import interviewRouter from './routes/interview-routes.js';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();
const allowedOrigins = [
  'https://gen-ai-frontend.vercel.app',
];

app.use(express.json());
app.use(morgan('dev'));
app.use(cookieParser());
app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use('/api/interview', interviewRouter);
app.use('/api/auth', authRouter);

export default app;