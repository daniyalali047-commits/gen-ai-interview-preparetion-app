import express from 'express';
import authRouter from './routes/authroutes.js';
import interviewRouter from './routes/interview-routes.js';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import cors from 'cors';

const app = express();
const allowedOrigins = [
  'https://gen-ai-frontend.vercel.app',
  'https://literate-space-sniffle-779gp74569vpcwrgp-5173.app.github.dev',
  'http://localhost:5173',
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