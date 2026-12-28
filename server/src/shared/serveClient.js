import fs from 'node:fs';
import path from 'node:path';
import express, { Router } from 'express';
import { AppError } from './errors.js';

/** Serves the compiled client. Unknown paths get index.html because the client does its own routing. */
export function serveClient(directory) {
  if (!fs.existsSync(path.join(directory, 'index.html'))) {
    throw new Error('The client is not built. Run "npm run build" first');
  }

  const router = Router();
  // Asset names contain a content hash, so a changed file always has a new name.
  router.use('/assets', express.static(path.join(directory, 'assets'), { immutable: true, maxAge: '1y' }));
  router.use('/assets', () => {
    throw new AppError('NOT_FOUND');
  });
  router.use(express.static(directory, { index: false }));
  router.get('/{*path}', (_req, res) => res.sendFile('index.html', { root: directory }));
  return router;
}
