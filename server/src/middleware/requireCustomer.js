import jwt from 'jsonwebtoken';

export function requireCustomer(req, res, next) {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(503).json({ message: 'Customer accounts are not configured.' });
  }

  const token = req.cookies?.sweetCrumbsSession;

  if (!token) {
    return res.status(401).json({ message: 'Please sign in to continue.' });
  }

  try {
    const payload = jwt.verify(token, secret);

    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      return res.status(401).json({ message: 'Your session is invalid. Please sign in again.' });
    }

    req.customerId = payload.sub;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
}
