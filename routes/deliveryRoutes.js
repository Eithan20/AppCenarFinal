const express = require('express');
const router = express.Router();

const deliveryController = require('../controllers/deliveryController');
const upload = require('../middlewares/upload');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { handleValidationErrors } = require('../middlewares/validate');
const asyncHandler = require('../utils/asyncHandler');
const { profileValidator } = require('../middlewares/validators/deliveryValidators');

router.use(requireAuth, requireRole('Delivery'));

router.get('/home', asyncHandler(deliveryController.home));

router.get('/orders/:id', asyncHandler(deliveryController.orderDetail));
router.post('/orders/:id/complete', asyncHandler(deliveryController.completeOrder));

router.get('/profile', asyncHandler(deliveryController.showProfile));
router.post('/profile', upload.single('profilePhoto'), profileValidator, handleValidationErrors, asyncHandler(deliveryController.updateProfile));

module.exports = router;