const { Schema } = require('mongoose');
const User = require('../User');

const deliverySchema = new Schema({
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    profileImage: { type: String, default: null },
    // Un delivery solo puede tener un pedido en proceso a la vez. Se marca
    // ocupado cuando un comercio le asigna un pedido y se libera cuando lo
    // completa.
    isBusy: { type: Boolean, default: false }
});

module.exports = User.discriminator('Delivery', deliverySchema);