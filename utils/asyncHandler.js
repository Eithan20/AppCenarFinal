// Envuelve un controlador async: si la promesa rechaza (error de Mongoose,
// de red, lo que sea), lo pasa a next(err) en vez de dejar la petición
// colgada o tumbar el proceso completo. Se usa en las rutas:
// router.get('/algo', asyncHandler(controller.algo));
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;