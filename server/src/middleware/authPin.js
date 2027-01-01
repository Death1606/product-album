export function requireOwnerPin(req, res, next) {
  const expectedPin = (process.env.OWNER_PIN || '1234').trim();
  const providedPin = String(req.headers['x-owner-pin'] || '').trim();

  if (!providedPin || providedPin !== expectedPin) {
    return res.status(401).json({ error: 'Invalid owner PIN' });
  }
  next();
}
