const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const incidentRoutes = require('./routes/incidentRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

// General API rate limiter: max 200 requests per 15 minutes per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter rate limiter for incident creation to prevent spam
const createLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 creations per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many incidents created from this IP, please try again after a minute' },
});

app.use('/api/', apiLimiter);
app.use('/api/incidents', (req, res, next) => {
  if (req.method === 'POST') {
    return createLimiter(req, res, next);
  }
  next();
}, incidentRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
