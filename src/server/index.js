require('dotenv').config();

const express = require('express');

const logger = require('../logger');

const app = express();

app.use(express.json());

const port = Number(process.env.RECEIPT_SERVER_PORT) || 3000;

// Simple request logging middleware
app.use((req, res, next) => {
  const start = Date.now();
  logger.info('Incoming request', {
    method: req.method,
    path: req.path,
  });

  res.on('finish', () => {
    const durationMs = Date.now() - start;
    logger.info('Request completed', {
      method: req.method,
      path: req.path,
      statusCode: res.statusCode,
      durationMs,
    });
  });

  next();
});

app.post('/api/receipt/analyze', (req, res) => {
  logger.info('Handling /api/receipt/analyze', {
    body: req.body,
  });

  const staticResponse = {
    storeName: 'Demo Market',
    date: '2024-01-01T12:00:00Z',
    currency: 'UAH',
    total: 480.5,
    itemsGrouped: [
      {
        category: 'Groceries',
        items: [
          { name: 'Milk 1L', quantity: 2, price: 35.5, total: 71 },
          { name: 'Bread', quantity: 1, price: 25, total: 25 },
        ],
      },
      {
        category: 'Household',
        items: [
          { name: 'Dish Soap', quantity: 1, price: 80, total: 80 },
        ],
      },
      {
        category: 'Other',
        items: [
          { name: 'Chocolate', quantity: 3, price: 40, total: 120 },
          { name: 'Water 1.5L', quantity: 2, price: 22.75, total: 45.5 },
        ],
      },
    ],
  };

  logger.info('Sending static analysis response');
  res.json(staticResponse);
});

// Basic error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled server error', {
    error: err.message,
  });
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  logger.info('Receipt mock server is listening', { port });
});

