const { validationResult } = require('express-validator');

// Middleware genérico: si express-validator encontró errores en la
// request, toma el primero, lo manda como errorMessage por flash junto
// con los datos ya escritos en el formulario (formData) y redirige de
// vuelta a la misma URL. Se reutiliza en todos los controllers.
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        req.flash({
            errorMessage: errors.array()[0].msg,
            formData: req.body
        });
        return res.redirect(req.originalUrl);
    }

    next();
};

module.exports = { handleValidationErrors };