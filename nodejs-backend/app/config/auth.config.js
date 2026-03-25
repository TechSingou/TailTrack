// auth.config.js
// P0 fix: secret moved to environment variable — never hardcode in source
module.exports = {
  secret: process.env.JWT_SECRET,
};
