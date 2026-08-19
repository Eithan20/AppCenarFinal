const User = require('../models/User');
const Admin = require('../models/roles/Admin');
const BusinessType = require('../models/BusinessType');
const Settings = require('../models/Settings');
const Order = require('../models/Order');
const Product = require('../models/Product');

const DEFAULT_ITBIS = Number(process.env.APP_ITBIS_DISPLAY || 18);

// ---------- Dashboard ----------

const dashboard = async (req, res) => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
        totalOrders, todayOrders,
        activeBusinesses, inactiveBusinesses,
        activeClients, inactiveClients,
        activeDelivery, inactiveDelivery,
        totalProducts
    ] = await Promise.all([
        Order.countDocuments(),
        Order.countDocuments({ createdAt: { $gte: startOfToday } }),
        User.countDocuments({ role: 'Commerce', isActive: true }),
        User.countDocuments({ role: 'Commerce', isActive: false }),
        User.countDocuments({ role: 'Client', isActive: true }),
        User.countDocuments({ role: 'Client', isActive: false }),
        User.countDocuments({ role: 'Delivery', isActive: true }),
        User.countDocuments({ role: 'Delivery', isActive: false }),
        Product.countDocuments()
    ]);

    res.render('admin/dashboard', {
        stats: {
            totalOrders,
            todayOrders,
            totalBusinesses: activeBusinesses + inactiveBusinesses,
            activeBusinesses,
            inactiveBusinesses,
            totalClients: activeClients + inactiveClients,
            activeClients,
            inactiveClients,
            totalDelivery: activeDelivery + inactiveDelivery,
            activeDelivery,
            inactiveDelivery,
            totalProducts
        }
    });
};

// ---------- Clientes ----------

const listClients = async (req, res) => {
    const [clientUsers, orderCounts] = await Promise.all([
        User.find({ role: 'Client' }).sort({ createdAt: -1 }),
        Order.aggregate([{ $group: { _id: '$client', count: { $sum: 1 } } }])
    ]);

    const countByClient = new Map(orderCounts.map((o) => [String(o._id), o.count]));

    const clients = clientUsers.map((c) => ({
        _id: c._id,
        firstName: c.firstName,
        lastName: c.lastName,
        orderCount: countByClient.get(String(c._id)) || 0,
        phone: c.phone,
        email: c.email,
        active: c.isActive
    }));

    res.render('admin/clients', { clients });
};

const toggleClient = async (req, res) => {
    await toggleUserStatus(req, 'Client');
    res.redirect('/admin/clients');
};

// ---------- Delivery ----------

const listDelivery = async (req, res) => {
    const [deliveryUsersRaw, deliveredCounts] = await Promise.all([
        User.find({ role: 'Delivery' }).sort({ createdAt: -1 }),
        Order.aggregate([
            { $match: { status: 'Completed' } },
            { $group: { _id: '$delivery', count: { $sum: 1 } } }
        ])
    ]);

    const countByDelivery = new Map(deliveredCounts.map((o) => [String(o._id), o.count]));

    const deliveryUsers = deliveryUsersRaw.map((d) => ({
        _id: d._id,
        firstName: d.firstName,
        lastName: d.lastName,
        deliveredCount: countByDelivery.get(String(d._id)) || 0,
        phone: d.phone,
        email: d.email,
        active: d.isActive
    }));

    res.render('admin/delivery', { deliveryUsers });
};

const toggleDelivery = async (req, res) => {
    await toggleUserStatus(req, 'Delivery');
    res.redirect('/admin/delivery');
};

// ---------- Comercios ----------

const listBusiness = async (req, res) => {
    const [commerceUsers, orderCounts] = await Promise.all([
        User.find({ role: 'Commerce' }).sort({ createdAt: -1 }),
        Order.aggregate([{ $group: { _id: '$commerce', count: { $sum: 1 } } }])
    ]);

    const countByCommerce = new Map(orderCounts.map((o) => [String(o._id), o.count]));

    const businesses = commerceUsers.map((b) => ({
        _id: b._id,
        name: b.name,
        logo: b.logo,
        orderCount: countByCommerce.get(String(b._id)) || 0,
        phone: b.phone,
        openTime: b.openingTime,
        closeTime: b.closingTime,
        email: b.email,
        active: b.isActive
    }));

    res.render('admin/business', { businesses });
};

const toggleBusiness = async (req, res) => {
    await toggleUserStatus(req, 'Commerce');
    res.redirect('/admin/business');
};

const toggleUserStatus = async (req, role) => {
    const user = await User.findOne({ _id: req.params.id, role });

    if (!user) {
        req.flash({ errorMessage: 'Usuario no encontrado.' });
        return;
    }

    user.isActive = !user.isActive;
    await user.save();
};

// ---------- Administradores ----------

const listAdmins = async (req, res) => {
    const { id: currentAdminId } = req.session.user;
    const adminUsers = await Admin.find().sort({ createdAt: 1 });

    const admins = adminUsers.map((a) => ({
        _id: a._id,
        firstName: a.firstName,
        lastName: a.lastName,
        username: a.userName,
        idCard: a.cedula,
        email: a.email,
        active: a.isActive,
        isCurrentUser: String(a._id) === String(currentAdminId)
    }));

    res.render('admin/admins/list', { admins });
};

const newAdminForm = (req, res) => res.render('admin/admins/form', { admin: null });

const editAdminForm = async (req, res) => {
    const admin = await Admin.findById(req.params.id);

    if (!admin) {
        req.flash({ errorMessage: 'Administrador no encontrado.' });
        return res.redirect('/admin/admins');
    }

    res.render('admin/admins/form', {
        admin: {
            _id: admin._id,
            firstName: admin.firstName,
            lastName: admin.lastName,
            idCard: admin.cedula,
            email: admin.email,
            username: admin.userName
        }
    });
};

const createAdmin = async (req, res) => {
    const { firstName, lastName, idCard, email, username, password } = req.body;

    await Admin.create({
        firstName,
        lastName,
        cedula: idCard,
        email: email.toLowerCase(),
        userName: username,
        phone: '000-000-0000',
        password,
        isActive: true,
        isEmailConfirmed: true
    });

    res.redirect('/admin/admins');
};

const updateAdmin = async (req, res) => {
    const { id: currentAdminId } = req.session.user;

    if (String(req.params.id) === String(currentAdminId)) {
        req.flash({ errorMessage: 'No puedes editar tu propio usuario.' });
        return res.redirect('/admin/admins');
    }

    const { firstName, lastName, idCard, email, username, password } = req.body;

    const admin = await Admin.findById(req.params.id);
    if (!admin) {
        req.flash({ errorMessage: 'Administrador no encontrado.' });
        return res.redirect('/admin/admins');
    }

    admin.firstName = firstName;
    admin.lastName = lastName;
    admin.cedula = idCard;
    admin.email = email.toLowerCase();
    admin.userName = username;
    if (password) {
        admin.password = password;
    }
    await admin.save();

    res.redirect('/admin/admins');
};

const toggleAdmin = async (req, res) => {
    const { id: currentAdminId } = req.session.user;

    if (String(req.params.id) === String(currentAdminId)) {
        req.flash({ errorMessage: 'No puedes inactivar tu propio usuario.' });
        return res.redirect('/admin/admins');
    }

    const admin = await Admin.findById(req.params.id);
    if (admin) {
        admin.isActive = !admin.isActive;
        await admin.save();
    }

    res.redirect('/admin/admins');
};

// ---------- Configuración (ITBIS) ----------

const showConfiguration = async (req, res) => {
    const setting = await Settings.findOneAndUpdate(
        { key: 'ITBIS' },
        { $setOnInsert: { value: DEFAULT_ITBIS } },
        { upsert: true, new: true }
    );

    res.render('admin/configuration', { configuration: { itbis: setting.value } });
};

const updateConfiguration = async (req, res) => {
    const { itbis } = req.body;

    await Settings.findOneAndUpdate(
        { key: 'ITBIS' },
        { value: Number(itbis) },
        { upsert: true }
    );

    req.flash({ successMessage: 'Configuración actualizada.' });
    res.redirect('/admin/configuration');
};

// ---------- Tipos de comercio ----------

const listBusinessTypes = async (req, res) => {
    const [types, commerceCounts] = await Promise.all([
        BusinessType.find().sort({ name: 1 }),
        User.aggregate([
            { $match: { role: 'Commerce' } },
            { $group: { _id: '$commerceType', count: { $sum: 1 } } }
        ])
    ]);

    const countByType = new Map(commerceCounts.map((c) => [String(c._id), c.count]));

    const businessTypes = types.map((t) => ({
        _id: t._id,
        name: t.name,
        description: t.description,
        icon: t.icon,
        businessCount: countByType.get(String(t._id)) || 0
    }));

    res.render('admin/business-type/list', { businessTypes });
};

const newBusinessTypeForm = (req, res) => res.render('admin/business-type/form', { businessType: null });

const editBusinessTypeForm = async (req, res) => {
    const businessType = await BusinessType.findById(req.params.id).lean();

    if (!businessType) {
        req.flash({ errorMessage: 'Tipo de comercio no encontrado.' });
        return res.redirect('/admin/business-type');
    }

    res.render('admin/business-type/form', { businessType });
};

const createBusinessType = async (req, res) => {
    const { name, description } = req.body;

    await BusinessType.create({
        name,
        description,
        icon: req.file ? `/uploads/${req.file.filename}` : null
    });

    res.redirect('/admin/business-type');
};

const updateBusinessType = async (req, res) => {
    const { name, description } = req.body;

    const businessType = await BusinessType.findById(req.params.id);
    if (!businessType) {
        req.flash({ errorMessage: 'Tipo de comercio no encontrado.' });
        return res.redirect('/admin/business-type');
    }

    businessType.name = name;
    businessType.description = description;
    if (req.file) {
        businessType.icon = `/uploads/${req.file.filename}`;
    }
    await businessType.save();

    res.redirect('/admin/business-type');
};

const confirmDeleteBusinessType = async (req, res) => {
    const businessType = await BusinessType.findById(req.params.id).lean();

    if (!businessType) {
        req.flash({ errorMessage: 'Tipo de comercio no encontrado.' });
        return res.redirect('/admin/business-type');
    }

    res.render('admin/business-type/confirm-delete', { businessType });
};

const deleteBusinessType = async (req, res) => {
    await User.deleteMany({ role: 'Commerce', commerceType: req.params.id });
    await BusinessType.findByIdAndDelete(req.params.id);

    res.redirect('/admin/business-type');
};

module.exports = {
    dashboard,
    listClients,
    toggleClient,
    listDelivery,
    toggleDelivery,
    listBusiness,
    toggleBusiness,
    listAdmins,
    newAdminForm,
    editAdminForm,
    createAdmin,
    updateAdmin,
    toggleAdmin,
    showConfiguration,
    updateConfiguration,
    listBusinessTypes,
    newBusinessTypeForm,
    editBusinessTypeForm,
    createBusinessType,
    updateBusinessType,
    confirmDeleteBusinessType,
    deleteBusinessType
};