import app from './app';
import { env, validateEnv } from './config/env';
import { testConnection } from './config/database';
import { startScheduler } from './agent';

async function bootstrap(): Promise<void> {
  try {
    validateEnv();

    const dbConnected = await testConnection();
    if (!dbConnected) {
      console.error('Failed to connect to database. Exiting...');
      process.exit(1);
    }
    console.log('Database connected successfully');

    startScheduler();

    app.listen(env.PORT, () => {
      console.log(`ShopOps Server is running on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error('Server bootstrap failed:', error);
    process.exit(1);
  }
}

bootstrap();
