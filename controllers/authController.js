const crypto = require('crypto');

const User = require('../models/User');
const BusinessType = require('../models/BusinessType');
const Client = require('../models/roles/Client');
const Delivery = require('../models/roles/Delivery');
const Commerce = require('../models/roles/Commerce');
const { ROLE_HOME } = require('../middlewares/auth');
const { sendConfirmationEmail, sendPasswordResetEmail } = require('../config/mailer');

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora

// ---------- Pantallas GET ----------

const showLogin = (req, res) => res.render('auth/login', {
    formData: res.locals.flash && res.locals.flash.formData
});

const showRecord = (req, res) => res.render('auth/record', {
    formData: res.locals.flash && res.locals.flash.formData
});

const showBusinessRecord = async (req, res) => {
    const businessTypesRaw = await BusinessType.find().sort({ name: 1 }).lean();
    const businessTypes = businessTypesRaw.map((bt) => ({ ...bt, _id: String(bt._id) }));

    res.render('auth/business-record', {
        businessTypes,
        formData: res.locals.flash && res.locals.flash.formData
    });
};

const showForgotPassword = (req, res) => res.render('auth/forgot-password');

const showResetPassword = (req, res) => res.render('auth/reset-password', { token: req.query.token });

const showConfirmEmail = async (req, res) => {
    const { token } = req.query;

    if (!token) {
        return res.render('auth/confirm-email', {
            success: false,
            message: 'Enlace de activación inválido.'
        });
    }

    const user = await User.findOne({ emailConfirmToken: token });

    if (!user) {
        return res.render('auth/confirm-email', {
            success: false,
            message: 'El enlace es inválido o ya fue usado.'
        });
    }

    user.isActive = true;
    user.isEmailConfirmed = true;
    user.emailConfirmToken = null;
    await user.save();

    res.render('auth/confirm-email', {
        success: true,
        message: 'Tu cuenta fue activada correctamente. Ya puedes iniciar sesión.'
    });
};

// ---------- Acciones POST ----------

const login = async (req, res) => {
    const { username, password } = req.body;

    const user = await User.findOne({
        $or: [{ userName: username }, { email: username.toLowerCase() }]
    });

    if (!user || !(await user.comparePassword(password))) {
        req.flash({
            errorMessage: 'Usuario o contraseña incorrectos.',
            formData: { username }
        });
        return res.redirect('/login');
    }

    if (!user.isActive) {
        req.flash({
            errorMessage: 'Tu cuenta está inactiva. Revisa tu correo para activarla o contacta a un administrador.',
            formData: { username }
        });
        return res.redirect('/login');
    }

    req.session.user = {
        id: user._id,
        userName: user.userName,
        email: user.email,
        role: user.role
    };

    res.redirect(ROLE_HOME[user.role] || '/login');
};

const logout = (req, res) => {
    req.session.destroy(() => res.redirect('/login'));
};

const record = async (req, res) => {
    const { firstName, lastName, phone, email, username, role, password } = req.body;
    const file = req.file;

    const Model = role === 'Client' ? Client : Delivery;
    const emailConfirmToken = crypto.randomBytes(32).toString('hex');

    await Model.create({
        userName: username,
        email: email.toLowerCase(),
        password,
        phone,
        firstName,
        lastName,
        profileImage: file ? `/uploads/${file.filename}` : null,
        isActive: false,
        isEmailConfirmed: false,
        emailConfirmToken
    });

    await sendConfirmationEmail(email, emailConfirmToken);

    req.flash({ successMessage: 'Cuenta creada. Revisa tu correo para activarla antes de iniciar sesión.' });
    res.redirect('/login');
};

const businessRecord = async (req, res) => {
    const { businessName, phone, email, openTime, closeTime, businessType, password } = req.body;
    const file = req.file;

    const generatedUserName = `${email.split('@')[0]}${Date.now().toString().slice(-4)}`;
    const emailConfirmToken = crypto.randomBytes(32).toString('hex');

    await Commerce.create({
        userName: generatedUserName,
        email: email.toLowerCase(),
        password,
        phone,
        name: businessName,
        logo: file ? `/uploads/${file.filename}` : null,
        openingTime: openTime,
        closingTime: closeTime,
        commerceType: businessType,
        isActive: false,
        isEmailConfirmed: false,
        emailConfirmToken
    });

    await sendConfirmationEmail(email, emailConfirmToken);

    req.flash({ successMessage: 'Comercio registrado. Revisa tu correo para activarlo antes de iniciar sesión.' });
    res.redirect('/login');
};

const forgotPassword = async (req, res) => {
    const { username } = req.body;

    const user = await User.findOne({
        $or: [{ userName: username }, { email: username.toLowerCase() }]
    });

    if (user) {
        const token = crypto.randomBytes(32).toString('hex');
        user.passwordResetToken = token;
        user.passwordResetExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
        await user.save();
        await sendPasswordResetEmail(user.email, token);
    }

    req.flash({ successMessage: 'Si el usuario existe, se envió un correo con instrucciones.' });
    res.redirect('/forgot-password');
};

const resetPassword = async (req, res) => {
    const { token } = req.query;
    const { password } = req.body;

    const user = await User.findOne({
        passwordResetToken: token,
        passwordResetExpires: { $gt: new Date() }
    });

    if (!user) {
        req.flash({ errorMessage: 'El enlace es inválido o expiró.' });
        return res.redirect(`/reset-password?token=${token}`);
    }

    user.password = password;
    user.passwordResetToken = null;
    user.passwordResetExpires = null;
    await user.save();

    req.flash({ successMessage: 'Contraseña actualizada. Ya puedes iniciar sesión.' });
    res.redirect('/login');
};

module.exports = {
    showLogin,
    showRecord,
    showBusinessRecord,
    showForgotPassword,
    showResetPassword,
    showConfirmEmail,
    login,
    logout,
    record,
    businessRecord,
    forgotPassword,
    resetPassword
};