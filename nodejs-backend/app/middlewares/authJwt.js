// authJwt.js
// P0 fix: all functions now declared with const — were implicit globals
const jwt = require('jsonwebtoken');
const config = require('../config/auth.config');
const db = require('../models');

const User = db.user;
const Role = db.role;

const verifyToken = (req, res, next) => {
  const token = req.headers['x-access-token'];

  if (!token) {
    return res.status(403).send({ message: 'No token provided.' });
  }

  jwt.verify(token, config.secret, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: 'Unauthorized.' });
    }
    req.userId = decoded.id;
    next();
  });
};

const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).send({ message: 'User not found.' });
    const roles = await Role.find({ _id: { $in: user.roles } });
    for (const role of roles) {
      if (role.name === 'admin') return next();
    }
    res.status(403).send({ message: 'Admin role required.' });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

const isManager = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).send({ message: 'User not found.' });
    const roles = await Role.find({ _id: { $in: user.roles } });
    for (const role of roles) {
      if (role.name === 'manager') return next();
    }
    res.status(403).send({ message: 'Manager role required.' });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

const authJwt = { verifyToken, isAdmin, isManager };
module.exports = authJwt;
