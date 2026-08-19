const nodemailer = require('nodemailer');

// Toma las credenciales SMTP de las variables de entorno
// definidas en .env.development / .env.qa (ver .env.example).
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465, // true solo si el puerto es 465
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

const APP_BASE_URL = process.env.APP_BASE_URL || 'http://localhost:3001';

const sendMail = async ({ to, subject, html }) => {
    await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to,
        subject,
        html
    });
};

const sendConfirmationEmail = async (to, token) => {
    const link = `${APP_BASE_URL}/confirm-email?token=${token}`;

    await sendMail({
        to,
        subject: 'Activa tu cuenta en AppCenar',
        html: `
            <p>¡Gracias por registrarte en AppCenar!</p>
            <p>Haz clic en el siguiente enlace para activar tu cuenta:</p>
            <p><a href="${link}">${link}</a></p>
            <p>Si no creaste esta cuenta, puedes ignorar este correo.</p>
        `
    });
};

const sendPasswordResetEmail = async (to, token) => {
    const link = `${APP_BASE_URL}/reset-password?token=${token}`;

    await sendMail({
        to,
        subject: 'Recupera tu contraseña en AppCenar',
        html: `
            <p>Recibimos una solicitud para restablecer tu contraseña.</p>
            <p>Haz clic en el siguiente enlace (válido por 1 hora):</p>
            <p><a href="${link}">${link}</a></p>
            <p>Si no fuiste tú, puedes ignorar este correo.</p>
        `
    });
};

module.exports = {
    sendMail,
    sendConfirmationEmail,
    sendPasswordResetEmail
};