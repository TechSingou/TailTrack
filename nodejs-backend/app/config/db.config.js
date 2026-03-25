// db.config.js
// P0 fix: URI moved to environment variable
module.exports = {
  DB: process.env.MONGO_URI || 'mongodb://localhost:27017/tailtrack',
};
