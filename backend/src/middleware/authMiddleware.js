const jwt = require('jsonwebtoken');

function verifyJwtToken(token) {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error('JWT_SECRET_MISSING');
  }

  const decoded = jwt.verify(token, jwtSecret);
  return {
    id: decoded.userId,
    name: decoded.name,
    email: decoded.email,
  };
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication token is required' });
  }

  const token = authHeader.slice(7).trim();

  try {
    req.user = verifyJwtToken(token);
    return next();
  } catch (error) {
    if (error.message === 'JWT_SECRET_MISSING') {
      console.error('JWT_SECRET is missing from environment variables.');
      return res.status(500).json({ message: 'Server authentication configuration error' });
    }
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

authMiddleware.verifyJwtToken = verifyJwtToken;

module.exports = authMiddleware;
