const mongoose = require('mongoose');
const { Schema } = mongoose;

const favoriteSchema = new Schema({
    client: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    commerce: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

// Un mismo comercio no puede quedar duplicado como favorito del mismo cliente.
favoriteSchema.index({ client: 1, commerce: 1 }, { unique: true });

module.exports = mongoose.model('Favorite', favoriteSchema);