const express = require('express');
const router = express.Router();

const adminController = require('../controllers/adminController');
const upload = require('../middlewares/upload');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { handleValidationErrors } = require('../middlewares/validate');
const asyncHandler = require('../utils/asyncHandler');
const {
    createAdminValidator,
    updateAdminValidator,
    configurationValidator,
    businessTypeValidator
} = require('../middlewares/validators/adminValidators');

router.use(requireAuth, requireRole('Admin'));

router.get('/dashboard', asyncHandler(adminController.dashboard));

router.get('/clients', asyncHandler(adminController.listClients));
router.post('/clients/:id/toggle', asyncHandler(adminController.toggleClient));

router.get('/delivery', asyncHandler(adminController.listDelivery));
router.post('/delivery/:id/toggle', asyncHandler(adminController.toggleDelivery));

router.get('/business', asyncHandler(adminController.listBusiness));
router.post('/business/:id/toggle', asyncHandler(adminController.toggleBusiness));

router.get('/admins', asyncHandler(adminController.listAdmins));
router.get('/admins/new', adminController.newAdminForm);
router.post('/admins/new', createAdminValidator, handleValidationErrors, asyncHandler(adminController.createAdmin));
router.get('/admins/:id/edit', asyncHandler(adminController.editAdminForm));
router.post('/admins/:id/edit', updateAdminValidator, handleValidationErrors, asyncHandler(adminController.updateAdmin));
router.post('/admins/:id/toggle', asyncHandler(adminController.toggleAdmin));

router.get('/configuration', asyncHandler(adminController.showConfiguration));
router.post('/configuration', configurationValidator, handleValidationErrors, asyncHandler(adminController.updateConfiguration));

router.get('/business-type', asyncHandler(adminController.listBusinessTypes));
router.get('/business-type/new', adminController.newBusinessTypeForm);
router.post('/business-type/new', upload.single('icon'), businessTypeValidator, handleValidationErrors, asyncHandler(adminController.createBusinessType));
router.get('/business-type/:id/edit', asyncHandler(adminController.editBusinessTypeForm));
router.post('/business-type/:id/edit', upload.single('icon'), businessTypeValidator, handleValidationErrors, asyncHandler(adminController.updateBusinessType));
router.get('/business-type/:id/delete', asyncHandler(adminController.confirmDeleteBusinessType));
router.post('/business-type/:id/delete', asyncHandler(adminController.deleteBusinessType));

module.exports = router;