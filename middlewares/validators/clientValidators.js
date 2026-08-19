const { body } = require('express-validator');

const profileValidator = [
    body('firstName').trim().notEmpty().withMessage('El nombre es requerido.'),
    body('lastName').trim().notEmpty().withMessage('El apellido es requerido.'),
    body('phone').trim().notEmpty().withMessage('El teléfono es requerido.')
];

const addressValidator = [
    body('name').trim().notEmpty().withMessage('El nombre de la dirección es requerido.'),
    body('description').trim().notEmpty().withMessage('La descripción es requerida.')
];

module.exports = { profileValidator, addressValidator };