import express from 'express';
import cors from 'cors';
import { responseMiddleware } from './middleware/response';
import { errorHandler } from './middleware/errorHandler';
import router from './routes';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(responseMiddleware);

app.use(router);

app.use(errorHandler);

export default app;
