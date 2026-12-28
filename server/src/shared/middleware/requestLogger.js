export function requestLogger(logger) {
  return (req, res, next) => {
    const startedAt = performance.now();
    // The query string is left out because it can carry user input.
    const path = req.originalUrl.split('?')[0];
    res.on('finish', () => {
      logger.info('request', {
        method: req.method,
        path,
        status: res.statusCode,
        durationMs: Math.round(performance.now() - startedAt),
      });
    });
    next();
  };
}
