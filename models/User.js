const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { Schema } = mongoose;

// Esquema base de usuario. Los campos específicos de cada rol (Client,
// Delivery, Commerce, Admin) se agregan mediante discriminators en
// models/roles/*.js, todos guardados en la misma colección "users".
const userSchema = new Schema({
    userName: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    phone: { type: String, trim: true },
    role: {
        type: String,
        required: true,
        enum: ['Client', 'Delivery', 'Commerce', 'Admin']
    },
    isActive: { type: Boolean, default: true },
    isEmailConfirmed: { type: Boolean, default: false },
    emailConfirmToken: { type: String, default: null },
    passwordResetToken: { type: String, default: null },
    passwordResetExpires: { type: Date, default: null }
}, {
    timestamps: true,
    discriminatorKey: 'role'
});

// Hashea la contraseña antes de guardar, solo si fue modificada.
userSchema.pre('save', async function hashPassword(next) {
    if (!this.isModified('password')) {
        return next();
    }
    this.password = await bcrypt.hash(this.password, 10);
    next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
    return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);