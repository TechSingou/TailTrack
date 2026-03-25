// verifySignUp.js
// P0 fix: all functions declared with const — were implicit globals
const db = require('../models');
const ROLES = db.ROLES;
const User = db.user;

const checkDuplicateUserEmail = async (req, res, next) => {
  try {
    const userByEmail = await User.findOne({ email: req.body.email });
    if (userByEmail) {
      return res.status(400).send({ message: 'Email is already in use.' });
    }
    next();
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

const checkRolesExisted = (req, res, next) => {
  if (req.body.roles) {
    for (const role of req.body.roles) {
      if (!ROLES.includes(role)) {
        return res.status(400).send({
          message: `Role '${role}' does not exist. Valid roles: ${ROLES.join(', ')}.`,
        });
      }
    }
  }
  next();
};

const verifySignUp = { checkDuplicateUserEmail, checkRolesExisted };
module.exports = verifySignUp;
