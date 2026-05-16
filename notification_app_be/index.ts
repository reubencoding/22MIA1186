import express, { Request, Response, NextFunction } from 'express';
import { Log } from '../logging_middleware/index';

const app = express();
app.use(express.json());

app.get('/health', async (req: Request, res: Response) => {
  await Log('backend', 'info', 'route', 'Health check endpoint called');
  res.json({ status: 'ok' });
});

app.post('/api/notifications', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message } = req.body;
    
    if (!message) {
      await Log('backend', 'warn', 'handler', 'Received empty notification message');
      res.status(400).json({ error: 'Message is required' });
      return;
    }

    await Log('backend', 'info', 'service', `Processing notification: ${message}`);
    
    await Log('backend', 'debug', 'db', 'Connecting to database to save notification');
    
    res.json({ success: true, message: 'Notification sent' });
  } catch (error) {
    await Log('backend', 'error', 'handler', `Error processing notification: ${error}`);
    next(error);
  }
});

app.get('/crash', async (req: Request, res: Response) => {
  await Log('backend', 'fatal', 'db', 'Critical database connection failure.');
  res.status(500).json({ error: 'Internal Server Error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  await Log('backend', 'info', 'config', `Server starting on port ${PORT}`);
  console.log(`Server listening on port ${PORT}`);
});
