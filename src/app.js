import express from 'express';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { PRODUCTS, calculateTotal } from './cart.js';

const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');

export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(express.static(publicDir));

  // Who am I? The deploy pipeline sets these values on Day 2.
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      environment: process.env.APP_ENV || 'local',
      commit: process.env.GIT_SHA || 'not set',
      version: process.env.APP_VERSION || 'dev',
    });
  });

  app.get('/api/products', (req, res) => {
    res.json(PRODUCTS);
  });

  app.post('/api/cart/total', (req, res) => {
    try {
      const { items = [], code } = req.body ?? {};
      res.json(calculateTotal(items, code));
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  });

  return app;
}
