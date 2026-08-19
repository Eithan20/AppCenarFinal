const mongoose = require('mongoose');
const { Schema } = mongoose;

// Configuración global del sistema, guardada como pares clave/valor. Por
// ahora solo se usa la clave 'ITBIS'.
const settingsSchema = new Schema({
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: Schema.Types.Mixed, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);