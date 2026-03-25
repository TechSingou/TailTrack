// server.js — load env first, before any other require
require('dotenv').config();

const http = require('http');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cookieSession = require('cookie-session');
const db = require('./app/models/index');
const dbConfig = require('./app/config/db.config');
const { SocketServer } = require('./app/streaming/socketServer');

const app = express();
const Role = db.role;

// P0 fix: restrict CORS to the configured frontend origin
const corsOptions = {
  credentials: true,
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

// P1 fix: helmet first, then cors
app.use(helmet());
app.use(cors(corsOptions));

// P1 fix: morgan only in development
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// P0 fix: cookie secret from env var — was literal string 'COOKIE_SECRET'
app.use(
  cookieSession({
    name: 'tailtrack-session',
    keys: [process.env.COOKIE_SECRET],
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  })
);

// P1 fix: rate limiting on auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
});

// DB connection
db.mongoose
  .connect(dbConfig.DB)
  .then(() => {
    console.log('Connected to MongoDB.');
    initial();
  })
  .catch((err) => {
    console.error('Connection error', err);
    process.exit(1);
  });

async function initial() {
  try {
    const count = await Role.estimatedDocumentCount();
    if (count === 0) {
      const roles = [{ name: 'user' }, { name: 'manager' }, { name: 'admin' }];
      await Promise.all(roles.map((r) => new Role(r).save()));
      console.log('Default roles seeded: user, manager, admin');
    }
  } catch (err) {
    console.error('Role seeding failed:', err);
  }
}

// Routes — apply rate limiter to auth
require('./app/routes/auth.routes')(app, authLimiter);
require('./app/routes/user.routes')(app);

// HTTP + Socket.io server
const server = http.createServer(app);
SocketServer({ httpServer: server });

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT} [${process.env.NODE_ENV}]`);
});
