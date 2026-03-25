// logGenerator.js
const fs = require('fs');
const path = require('path');
const { loadLastLogId, saveLastLogId } = require('./idManager');

// P1 fix: use __dirname so the file is always in the same dir as this script
const LOG_FILE = path.join(__dirname, 'simulated_logs.txt');

const levels = ['INFO', 'WARN', 'ERROR'];
const services = ['auth', 'payment', 'user', 'notification', 'search', 'inventory', 'shipping'];

const messages = {
  auth: {
    info:  ['User login successful'],
    warn:  ['User login failed: invalid password', 'JWT token expired'],
    error: ['Account locked after 5 attempts'],
  },
  payment: {
    info:  ['Payment processed successfully', 'Transaction refunded'],
    warn:  ['Payment failed: insufficient funds', 'Credit card expired'],
    error: [],
  },
  user: {
    info:  ['User profile updated', 'User registered successfully', 'Password reset requested', 'User deleted account'],
    warn:  [],
    error: ['Account locked after 2 years of inactivity'],
  },
  notification: {
    info:  ['Email sent to user', 'Push notification sent', 'User unsubscribed from notifications'],
    warn:  ['SMS delivery failed'],
    error: [],
  },
  search: {
    info:  ['Search completed with 10 results', 'No results found for query'],
    warn:  ['Search query took 10s'],
    error: ['Search error: timeout'],
  },
  inventory: {
    info:  ['New item added to catalog', 'Inventory sync completed', 'Product stock updated'],
    warn:  ['Item out of stock'],
    error: [],
  },
  shipping: {
    info:  ['Package shipped', 'Package delivered'],
    warn:  ['Shipment delayed'],
    error: ['Delivery failed: address not found'],
  },
};

function randomFrom(arr) {
  if (!arr.length) return '';
  return arr[Math.floor(Math.random() * arr.length)];
}

let id = loadLastLogId();

setInterval(() => {
  const now = new Date().toISOString().replace('T', ' ').split('.')[0];
  const level = randomFrom(levels);
  const service = randomFrom(services);
  const levelKey = level.toLowerCase();
  const message = randomFrom(messages[service][levelKey] || []);

  if (!message) return;

  const log = `${id} [${now}] ${level} [${service}] - ${message}\n`;
  fs.appendFileSync(LOG_FILE, log);
  id += 1;
  saveLastLogId(id);
}, 1000);
