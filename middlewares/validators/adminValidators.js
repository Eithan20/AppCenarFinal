const { body } = require('express-validator');
const User = require('../../models/User');

const createAdminValidator = [
    body('firstName').trim().notEmpty().withMessage('El nombre es requerido.'),
    body('lastName').trim().notEmpty().withMessage('El apellido es requerido.'),
    body('idCard').trim().notEmpty().withMessage('La cédula es requerida.'),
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
    body('password').notEmpty().withMessage('La contraseña es requerida.'),
    body('confirmPassword')
        .notEmpty().withMessage('Debes confirmar la contraseña.')
        .bail()
        .custom((value, { req }) => value === req.body.password)
        .withMessage('Las contraseñas no coinciden.')
];

const updateAdminValidator = [
    body('firstName').trim().notEmpty().withMessage('El nombre es requerido.'),
    body('lastName').trim().notEmpty().withMessage('El apellido es requerido.'),
    body('idCard').trim().notEmpty().withMessage('La cédula es requerida.'),
    body('email').trim().notEmpty().withMessage('El correo es requerido.').bail().isEmail().withMessage('El correo no es válido.'),
    body('username').trim().notEmpty().withMessage('El nombre de usuario es requerido.'),
    body('confirmPassword').custom((value, { req }) => {
        if (req.body.password && value !== req.body.password) {
            throw new Error('Las contraseñas no coinciden.');
        }
        return true;
    })
];

const configurationValidator = [
    body('itbis')
        .notEmpty().withMessage('El ITBIS es requerido.')
        .bail()
        .isFloat({ min: 0 }).withMessage('El ITBIS debe ser un número válido.')
];

const businessTypeValidator = [
    body('name').trim().notEmpty().withMessage('El nombre del tipo es requerido.'),
    body('description').trim().notEmpty().withMessage('La descripción es requerida.')
];

module.exports = {
    createAdminValidator,
    updateAdminValidator,
    configurationValidator,
    businessTypeValidator
};