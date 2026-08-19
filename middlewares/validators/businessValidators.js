const { body } = require('express-validator');

const profileValidator = [
    body('openTime').trim().notEmpty().withMessage('La hora de apertura es requerida.'),
    body('closeTime').trim().notEmpty().withMessage('La hora de cierre es requerida.'),
    body('phone').trim().notEmpty().withMessage('El teléfono es requerido.'),
    body('email').trim().notEmpty().withMessage('El correo es requerido.').bail().isEmail().withMessage('El correo no es válido.')
];

const categoryValidator = [
    body('name').trim().notEmpty().withMessage('El nombre de la categoría es requerido.'),
    body('description').trim().notEmpty().withMessage('La descripción es requerida.')
];

const productValidator = [
    body('name').trim().notEmpty().withMessage('El nombre del producto es requerido.'),
    body('description').trim().notEmpty().withMessage('La descripción es requerida.'),
    body('price').notEmpty().withMessage('El precio es requerido.').bail().isFloat({ min: 0 }).withMessage('El precio debe ser un número válido.'),
    body('category').notEmpty().withMessage('Selecciona una categoría.')
];

module.exports = { profileValidator, categoryValidator, productValidator };