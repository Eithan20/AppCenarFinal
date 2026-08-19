const mongoose = require('mongoose');
const { Schema } = mongoose;

const businessTypeSchema = new Schema({
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, required: true, trim: true },
    icon: { type: String, default: null }
}, { timestamps: true });

module.exports = mongoose.model('BusinessType', businessTypeSchema);