const ROLE_HOME = {
    Client: '/client/home',
    Delivery: '/delivery/home',
    Commerce: '/business/home',
    Admin: '/admin/dashboard'
};

// Exige que haya una sesión activa. Ya no depende de un token JWT: basta
// con que exista el usuario guardado en sesión tras el login.
const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    next();
};

const requireRole = (...roles) => (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/login');
    }
    if (!roles.includes(req.session.user.role)) {
        req.flash({ errorMessage: 'No tienes permiso para acceder a esa sección.' });
        return res.redirect(ROLE_HOME[req.session.user.role] || '/login');
    }
    next();
};

const redirectIfAuthenticated = (req, res, next) => {
    if (req.session.user) {
        return res.redirect(ROLE_HOME[req.session.user.role] || '/login');
    }
    next();
};

module.exports = { requireAuth, requireRole, redirectIfAuthenticated, ROLE_HOME };