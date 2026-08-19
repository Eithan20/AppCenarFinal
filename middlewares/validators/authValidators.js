const { body } = require('express-validator');
const User = require('../../models/User');

// ---------- Login ----------

const loginValidator = [
    body('username').trim().notEmpty().withMessage('El usuario o correo es requerido.'),
    body('password').notEmpty().withMessage('La contraseña es requerida.')
];

// ---------- Registro (cliente / delivery) ----------

const recordValidator = [
    body('firstName').trim().notEmpty().withMessage('El nombre es requerido.'),
    body('lastName').trim().notEmpty().withMessage('El apellido es requerido.'),
    body('phone').trim().notEmpty().withMessage('El teléfono es requerido.'),
    body('email')
        .trim().notEmpty().withMessage('El correo es requerido.')
        .bail()
        .isEmail().withMessage('El correo no es válido.')
        .bail()
        .custom(async (value) => {
            const exists = await User.exists({ email: value.toLowerCase() });
            if (exists) {
                throw new Error('Ya existe una cuenta con ese correo.');
            }
            return true;
        }),
    body('username')
        .trim().notEmpty().withMessage('El nombre de usuario es requerido.')
        .bail()
        .custom(async (value) => {
            const exists = await User.exists({ userName: value });
            if (exists) {
                throw new Error('Ese nombre de usuario ya está en uso.');
            }
            return true;
        }),
    body('role').notEmpty().isIn(['Client', 'Delivery']).withMessage('Selecciona con cuál rol te quieres registrar.'),
    body('password').notEmpty().withMessage('La contraseña es requerida.'),
    body('confirmPassword')
        .notEmpty().withMessage('Debes confirmar la contraseña.')
        .bail()
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Las contraseñas no coinciden.')
];

// ---------- Registro de comercio ----------

const businessRecordValidator = [
    body('businessName').trim().notEmpty().withMessage('El nombre del comercio es requerido.'),
    body('phone').trim().notEmpty().withMessage('El teléfono es requerido.'),
    body('email')
        .trim().notEmpty().withMessage('El correo es requerido.')
        .bail()
        .isEmail().withMessage('El correo no es válido.')
        .bail()
        .custom(async (value) => {
            const exists = await User.exists({ email: value.toLowerCase() });
            if (exists) {
                throw new Error('Ya existe una cuenta con ese correo.');
            }
            return true;
        }),
    body('openTime').trim().notEmpty().withMessage('La hora de apertura es requerida.'),
    body('closeTime').trim().notEmpty().withMessage('La hora de cierre es requerida.'),
    body('businessType').notEmpty().withMessage('Selecciona un tipo de comercio.'),
    body('password').notEmpty().withMessage('La contraseña es requerida.'),
    body('confirmPassword')
        .notEmpty().withMessage('Debes confirmar la contraseña.')
        .bail()
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Las contraseñas no coinciden.')
];

// ---------- Forgot / reset password ----------

const forgotPasswordValidator = [
    body('username').trim().notEmpty().withMessage('Ingresa tu usuario o correo.')
];

const resetPasswordValidator = [
    body('password').notEmpty().withMessage('La contraseña es requerida.'),
    body('confirmPassword')
        .notEmpty().withMessage('Debes confirmar la contraseña.')
        .bail()
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Las contraseñas no coinciden.')
];

module.exports = {
    loginValidator,
    recordValidator,
    businessRecordValidator,
    forgotPasswordValidator,
    resetPasswordValidator
};