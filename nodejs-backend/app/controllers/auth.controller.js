// auth.controller.js
const config = require('../config/auth.config');
const db = require('../models');
const User = db.user;
const Role = db.role;

const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// ─── Signup ──────────────────────────────────────────────────────────────────
exports.signup = async (req, res) => {
  // P1 fix: validate required fields before touching the DB
  const { firstName, email, password, roles } = req.body;
  if (!firstName || !email || !password) {
    return res.status(400).send({ message: 'firstName, email and password are required.' });
  }
  if (password.length < 6) {
    return res.status(400).send({ message: 'Password must be at least 6 characters.' });
  }

  try {
    // P1 fix: use async hash — hashSync blocks the event loop
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ firstName, email, password: hashedPassword });
    const userSaved = await user.save();

    if (roles && roles.length > 0) {
      const foundRoles = await Role.find({ name: { $in: roles } });
      userSaved.roles = foundRoles.map((r) => r._id);
    } else {
      const defaultRole = await Role.findOne({ name: 'user' });
      userSaved.roles = [defaultRole._id];
    }
    await userSaved.save();
    res.status(201).send({ message: 'User registered successfully.' });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};

// ─── Signin ───────────────────────────────────────────────────────────────────
exports.signin = async (req, res) => {
  // P1 fix: validate required fields
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).send({ message: 'Email and password are required.' });
  }

  try {
    // P0 fix: removed console.log of email + password
    const user = await User.findOne({ email }).populate('roles', '-__v');

    if (!user) {
      return res.status(404).send({ message: 'User not found.' });
    }

    // P1 fix: use async compare
    const passwordIsValid = await bcrypt.compare(password, user.password);
    if (!passwordIsValid) {
      return res.status(401).send({ message: 'Invalid password.' });
    }

    const jwtToken = jwt.sign(
      { id: user.id },
      config.secret,
      {
        algorithm: 'HS256',
        // P0 fix: removed allowInsecureKeySizes — use a proper 32+ char secret instead
        expiresIn: 900,
      }
    );

    // P0 fix: removed console.log of generated token

    const authorities = user.roles.map((r) => 'ROLE_' + r.name.toUpperCase());

    res.status(200).send({
      id: user._id,
      firstName: user.firstName,
      email: user.email,
      roles: authorities,
      accessToken: jwtToken,
    });
  } catch (error) {
    // P0 fix: was `err` (undefined) — now correctly `error.message`
    res.status(500).send({ message: error.message });
  }
};

// ─── Signout ──────────────────────────────────────────────────────────────────
exports.signout = async (req, res) => {
  try {
    req.session = null;
    return res.status(200).send({ message: "Signed out successfully." });
  } catch (err) {
    res.status(500).send({ message: err.message });
  }
};
