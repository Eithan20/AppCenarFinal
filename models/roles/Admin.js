const { Schema } = require('mongoose');
const User = require('../User');

const adminSchema = new Schema({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    cedula: { type: String, trim: true, default: null },
    isDefaultAdmin: { type: Boolean, default: false }
});

module.exports = User.discriminator('Admin', adminSchema);