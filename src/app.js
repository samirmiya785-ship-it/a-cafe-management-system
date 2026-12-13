import express from 'express';
import cookieParser from 'cookie-parser';
import authRouter from './routes/authroutes.js';
import adminRouter from './routes/adminRoutes.js';
import publicRouter from './routes/publicRoutes.js';

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/public", publicRouter);

export default app;