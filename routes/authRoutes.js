const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const upload = require('../middlewares/upload');
const { redirectIfAuthenticated } = require('../middlewares/auth');
const { handleValidationErrors } = require('../middlewares/validate');
const asyncHandler = require('../utils/asyncHandler');
const {
    loginValidator,
    recordValidator,
    businessRecordValidator,
    forgotPasswordValidator,
    resetPasswordValidator
} = require('../middlewares/validators/authValidators');

router.get('/', (req, res) => res.redirect('/login'));

router.get('/login', redirectIfAuthenticated, authController.showLogin);
router.get('/record', redirectIfAuthenticated, authController.showRecord);
router.get('/business-record', redirectIfAuthenticated, asyncHandler(authController.showBusinessRecord));
router.get('/forgot-password', redirectIfAuthenticated, authController.showForgotPassword);
router.get('/reset-password', redirectIfAuthenticated, authController.showResetPassword);
router.get('/confirm-email', asyncHandler(authController.showConfirmEmail));

router.post('/login', loginValidator, handleValidationErrors, asyncHandler(authController.login));
router.post('/logout', authController.logout);
router.post('/record', upload.single('profilePhoto'), recordValidator, handleValidationErrors, asyncHandler(authController.record));
router.post('/business-record', upload.single('logo'), businessRecordValidator, handleValidationErrors, asyncHandler(authController.businessRecord));
router.post('/forgot-password', forgotPasswordValidator, handleValidationErrors, asyncHandler(authController.forgotPassword));
router.post('/reset-password', resetPasswordValidator, handleValidationErrors, asyncHandler(authController.resetPassword));

module.exports = router;