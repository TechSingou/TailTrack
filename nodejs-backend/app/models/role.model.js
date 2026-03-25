// role.model.js — strengthened with required/unique/trim constraints
const mongoose = require('mongoose');

const Role = mongoose.model(
  'Role',
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
      },
    },
    { timestamps: true }
  )
);

module.exports = Role;
