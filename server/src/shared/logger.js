export function createLogger(write = (line) => process.stdout.write(line)) {
  const log = (level) => (message, fields = {}) =>
    write(`${JSON.stringify({ time: new Date().toISOString(), level, message, ...fields })}\n`);
  return { info: log('info'), error: log('error') };
}
