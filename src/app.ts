import express, { Request, Response, NextFunction } from 'express';
import authRouter from './auth/auth.controller';
import campaignRouter from './campaign/campaign.controller';

const app = express();
app.use(express.json());

app.use('/auth', authRouter);
app.use('/campaigns', campaignRouter);

app.get('/', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'ImpactFlow wallet auth service' });
});

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

export default app;
