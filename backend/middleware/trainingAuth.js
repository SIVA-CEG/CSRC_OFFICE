const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Not authenticated' });
  try {
    const p = jwt.verify(token, process.env.TRAINING_OFFICE_JWT_SECRET);
    if (p.scope !== 'training-office') return res.status(403).json({ message: 'Not allowed' });
    req.admin = p;
    next();
  } catch {
    res.status(401).json({ message: 'Session expired, please login again' });
  }
};