import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import wishlistRoutes from './route.js';
import globalErrorHandler from './errorController.js';

const app = express();

app.use(helmet());

app.use(express.json());

app.use('/api/v1/wishlist', wishlistRoutes);

app.use(globalErrorHandler);

app.get('/', (req, res) => {
  res.json({
    message: 'Wishlist Service is running',
  });
});

export default app;
