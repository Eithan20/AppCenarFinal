const mongoose = require('mongoose');
const { Schema } = mongoose;

// Dirección del cliente autenticado, según el documento funcional: solo
// nombre de la dirección y descripción (no street/sector/city/reference,
// eso era un ajuste que se había hecho para ApiCenar y no aplica aquí).
const addressSchema = new Schema({
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    client: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Address', addressSchema);