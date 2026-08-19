const express = require('express');
const router = express.Router();

const businessController = require('../controllers/businessController');
const upload = require('../middlewares/upload');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { handleValidationErrors } = require('../middlewares/validate');
const asyncHandler = require('../utils/asyncHandler');
const { profileValidator, categoryValidator, productValidator } = require('../middlewares/validators/businessValidators');

router.use(requireAuth, requireRole('Commerce'));

router.get('/home', asyncHandler(businessController.home));
router.get('/pedido/:id', asyncHandler(businessController.orderDetail));
router.post('/pedido/:id/asignar-delivery', asyncHandler(businessController.assignDelivery));

router.get('/profile', asyncHandler(businessController.showProfile));
router.post('/profile', upload.single('logo'), profileValidator, handleValidationErrors, asyncHandler(businessController.updateProfile));

router.get('/categories', asyncHandler(businessController.listCategories));
router.get('/categorias/nueva', businessController.newCategoryForm);
router.post('/categorias/nueva', categoryValidator, handleValidationErrors, asyncHandler(businessController.createCategory));
router.get('/categorias/:id/editar', asyncHandler(businessController.editCategoryForm));
router.post('/categorias/:id/editar', categoryValidator, handleValidationErrors, asyncHandler(businessController.updateCategory));
router.get('/categorias/:id/eliminar', asyncHandler(businessController.confirmDeleteCategory));
router.post('/categorias/:id/eliminar', asyncHandler(businessController.deleteCategory));

router.get('/products', asyncHandler(businessController.listProducts));
router.get('/productos/nuevo', asyncHandler(businessController.newProductForm));
router.post('/productos/nuevo', upload.single('image'), productValidator, handleValidationErrors, asyncHandler(businessController.createProduct));
router.get('/productos/:id/editar', asyncHandler(businessController.editProductForm));
router.post('/productos/:id/editar', upload.single('image'), productValidator, handleValidationErrors, asyncHandler(businessController.updateProduct));
router.get('/productos/:id/eliminar', asyncHandler(businessController.confirmDeleteProduct));
router.post('/productos/:id/eliminar', asyncHandler(businessController.deleteProduct));

module.exports = router;