import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { rotaNaoEncontrada, tratarErros } from './middleware/errorHandler';
import authRoutes from './routes/auth';
import statsRoutes from './routes/stats';
import ticketRoutes from './routes/tickets';
import userRoutes from './routes/users';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGINS }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stats', statsRoutes);

app.use(rotaNaoEncontrada);
app.use(tratarErros);

export default app;
