import express from 'express';
import cookieParser from 'cookie-parser';
import authRouter from './routes/authroutes.js';

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRouter);
export default app;