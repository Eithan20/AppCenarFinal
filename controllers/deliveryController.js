const Order = require('../models/Order');
const Delivery = require('../models/roles/Delivery');
const { mapOrderSummary, mapOrderDetail } = require('../utils/mapOrder');

// ---------- Home (pedidos asignados) ----------

const home = async (req, res) => {
    const { id } = req.session.user;

    const orders = await Order.find({ delivery: id })
        .populate('commerce', 'name logo')
        .sort({ createdAt: -1 });

    res.render('delivery/home', { orders: orders.map(mapOrderSummary) });
};

const orderDetail = async (req, res) => {
    const { id } = req.session.user;

    const order = await Order.findOne({ _id: req.params.id, delivery: id }).populate('commerce', 'name logo');

    if (!order) {
        req.flash({ errorMessage: 'Pedido no encontrado.' });
        return res.redirect('/delivery/home');
    }

    const addressText = order.status === 'InProgress'
        ? `${order.address.name} - ${order.address.description}`
        : null;

    const mapped = mapOrderDetail(order, { address: addressText });
    res.render('delivery/order-details', { order: mapped });
};

const completeOrder = async (req, res) => {
    const { id } = req.session.user;

    const order = await Order.findOne({ _id: req.params.id, delivery: id });

    if (!order || order.status !== 'InProgress') {
        req.flash({ errorMessage: 'Este pedido no se puede completar.' });
        return res.redirect(`/delivery/orders/${req.params.id}`);
    }

    order.status = 'Completed';
    await order.save();

    await Delivery.findByIdAndUpdate(id, { isBusy: false });

    req.flash({ successMessage: 'Pedido completado.' });
    res.redirect(`/delivery/orders/${req.params.id}`);
};

// ---------- Perfil ----------

const showProfile = async (req, res) => {
    const { id } = req.session.user;
    const delivery = await Delivery.findById(id);

    res.render('delivery/profile', {
        user: {
            firstName: delivery.firstName,
            lastName: delivery.lastName,
            phone: delivery.phone,
            profilePhoto: delivery.profileImage
        }
    });
};

const updateProfile = async (req, res) => {
    const { id } = req.session.user;
    const { firstName, lastName, phone } = req.body;

    const delivery = await Delivery.findById(id);
    delivery.firstName = firstName;
    delivery.lastName = lastName;
    delivery.phone = phone;
    if (req.file) {
        delivery.profileImage = `/uploads/${req.file.filename}`;
    }
    await delivery.save();

    req.flash({ successMessage: 'Perfil actualizado.' });
    res.redirect('/delivery/profile');
};

module.exports = {
    home,
    orderDetail,
    completeOrder,
    showProfile,
    updateProfile
};