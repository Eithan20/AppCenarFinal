const mongoose = require('mongoose');
const { Schema } = mongoose;

const orderItemSchema = new Schema({
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String, default: '' },
    quantity: { type: Number, required: true, default: 1 }
}, { _id: false });

const orderSchema = new Schema({
    client: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    commerce: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    delivery: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    // Se activa cuando el comercio "publica" el pedido para que los
    // deliveries disponibles lo vean y puedan aceptarlo.
    publishedForDelivery: { type: Boolean, default: false },
    address: {
        name: { type: String, required: true },
        description: { type: String, required: true }
    },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    itbis: { type: Number, required: true },
    total: { type: Number, required: true },
    status: {
        type: String,
        enum: ['Pending', 'InProgress', 'Completed', 'Cancelled'],
        default: 'Pending'
    }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);