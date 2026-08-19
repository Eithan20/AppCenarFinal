const { Schema } = require('mongoose');
const User = require('../User');

const commerceSchema = new Schema({
    name: { type: String, required: true, trim: true },
    logo: { type: String, default: null },
    openingTime: { type: String, required: true },
    closingTime: { type: String, required: true },
    commerceType: { type: Schema.Types.ObjectId, ref: 'BusinessType', required: true }
});

module.exports = User.discriminator('Commerce', commerceSchema);