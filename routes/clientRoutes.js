const express = require('express');
const router = express.Router();

const clientController = require('../controllers/clientController');
const upload = require('../middlewares/upload');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { handleValidationErrors } = require('../middlewares/validate');
const asyncHandler = require('../utils/asyncHandler');
const { profileValidator, addressValidator } = require('../middlewares/validators/clientValidators');

router.use(requireAuth, requireRole('Client'));

router.get('/home', asyncHandler(clientController.home));

router.get('/comercios/:typeId', asyncHandler(clientController.listComercios));
router.get('/comercio/:id', asyncHandler(clientController.catalog));

router.post('/carrito/agregar/:productId', asyncHandler(clientController.addToCart));
router.post('/carrito/quitar/:productId', clientController.removeFromCart);

router.get('/checkout', asyncHandler(clientController.showCheckout));
router.post('/pedido', asyncHandler(clientController.placeOrder));

router.get('/profile', asyncHandler(clientController.showProfile));
router.post('/profile', upload.single('profilePhoto'), profileValidator, handleValidationErrors, asyncHandler(clientController.updateProfile));

router.get('/orders', asyncHandler(clientController.myOrders));
router.get('/orders/:id', asyncHandler(clientController.orderDetail));
router.get('/orders/:id/cancel', asyncHandler(clientController.confirmCancelOrder));
router.post('/orders/:id/cancel', asyncHandler(clientController.cancelOrder));

router.get('/directions', asyncHandler(clientController.listDirections));
router.get('/directions/new', clientController.newDirectionForm);
router.post('/directions/new', addressValidator, handleValidationErrors, asyncHandler(clientController.createDirection));
router.get('/directions/:id/edit', asyncHandler(clientController.editDirectionForm));
router.post('/directions/:id/edit', addressValidator, handleValidationErrors, asyncHandler(clientController.updateDirection));
router.get('/directions/:id/delete', asyncHandler(clientController.confirmDeleteDirection));
router.post('/directions/:id/delete', asyncHandler(clientController.deleteDirection));

router.get('/favorites', asyncHandler(clientController.listFavorites));
router.post('/favorites/:commerceId', asyncHandler(clientController.toggleFavorite));

module.exports = router;