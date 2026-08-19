const { Schema } = require('mongoose');
const User = require('../User');

const clientSchema = new Schema({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    profileImage: { type: String, default: null }
});

module.exports = User.discriminator('Client', clientSchema);