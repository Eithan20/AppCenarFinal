const path = require('path');

const NODE_ENV = process.env.NODE_ENV || 'development';

// En development y qa se carga el .env correspondiente desde archivo local
// (cada uno apunta a su propia base de datos). En producción (Railway) las
// variables ya vienen inyectadas por la plataforma, así que no hace falta
// cargar ningún archivo.
if (NODE_ENV !== 'production') {
    require('dotenv').config({ path: path.join(__dirname, `.env.${NODE_ENV}`) });
}

const express = require('express');
const session = require('express-session');
const { engine } = require('express-handlebars');
const methodOverride = require('method-override');
const MongoStore = require('connect-mongo');

const connectDB = require('./config/db');

// Registra los discriminadores de User (Client/Delivery/Commerce/Admin).
require('./models/roles');

const app = express();

app.set('view engine', 'hbs');

app.engine(
    'hbs',
    engine({
        extname: 'hbs',
        defaultLayout: 'layout',
        layoutsDir: path.join(__dirname, 'views/layouts'),
        partialsDir: path.join(__dirname, 'views/partials'),
        helpers: require('./config/hbsHelpers')
    })
);

app.use(express.static(path.join(__dirname, 'public')));

app.use(express.urlencoded({
    extended: true
}));

app.use(express.json());

app.use(methodOverride('_method'));

app.use(session({
    secret: process.env.SESSION_SECRET || 'secret-dev',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        collectionName: 'sessions',
        ttl: 60 * 60 * 24 * 7
    }),
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
}));

app.use((req, res, next) => {
    req.flash = function(message) {
        req.session.flash = message;
    };

    next();
});

app.use((req, res, next) => {
    res.locals.flash = req.session.flash || null;
    delete req.session.flash;

    res.locals.user = req.session.user || null;

    next();
});

app.use('/', require('./routes/authRoutes'));
app.use('/admin', require('./routes/adminRoutes'));
app.use('/business', require('./routes/businessRoutes'));
app.use('/client', require('./routes/clientRoutes'));
app.use('/delivery', require('./routes/deliveryRoutes'));

app.use((req, res) => {
    res.status(404).render('404', {
        url: req.originalUrl
    });
});

app.use((err, req, res, next) => {
    console.error('Error no manejado:', err);

    if (res.headersSent) {
        return next(err);
    }

    if (req.flash) {
        req.flash({ errorMessage: 'Ocurrió un error inesperado. Intenta de nuevo.' });
    }

    res.redirect(req.get('Referer') || '/login');
});

const PORT = process.env.PORT || 3001;

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Servidor iniciado en puerto ${PORT} [${NODE_ENV}]`);
        });
    })
    .catch((error) => {
        console.error('No se pudo iniciar la aplicación:', error.message);
    });