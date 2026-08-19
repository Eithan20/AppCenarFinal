const BusinessType = require('../models/BusinessType');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Address = require('../models/Address');
const Favorite = require('../models/Favorite');
const Order = require('../models/Order');
const Settings = require('../models/Settings');
const Client = require('../models/roles/Client');
const { mapOrderSummary, mapOrderDetail } = require('../utils/mapOrder');

const DEFAULT_ITBIS = Number(process.env.APP_ITBIS_DISPLAY || 18);

// ---------- Home / listado de comercios / catálogo ----------

const home = async (req, res) => {
    const businessTypes = await BusinessType.find().sort({ name: 1 }).lean();
    res.render('client/home', { businessTypes });
};

const listComercios = async (req, res) => {
    const { id } = req.session.user;
    const { typeId } = req.params;
    const search = req.query.search || '';

    const query = { role: 'Commerce', isActive: true, commerceType: typeId };
    if (search) {
        query.name = { $regex: search, $options: 'i' };
    }

    const [businesses, businessType, favorites] = await Promise.all([
        require('../models/User').find(query).sort({ name: 1 }),
        BusinessType.findById(typeId),
        Favorite.find({ client: id })
    ]);

    const favoriteIds = new Set(favorites.map((f) => String(f.commerce)));

    res.render('client/list-comercios', {
        businesses: businesses.map((b) => ({
            _id: b._id,
            name: b.name,
            logo: b.logo,
            isFavorite: favoriteIds.has(String(b._id))
        })),
        search,
        businessTypeName: businessType ? businessType.name.toLowerCase() : 'comercios',
        businessTypeId: typeId
    });
};

const catalog = async (req, res) => {
    const Commerce = require('../models/roles/Commerce');
    const { id: commerceId } = req.params;

    const commerce = await Commerce.findOne({ _id: commerceId, isActive: true });

    if (!commerce) {
        req.flash({ errorMessage: 'No se pudo cargar el comercio.' });
        return res.redirect('/client/home');
    }

    const categories = await Category.find({ commerce: commerceId }).sort({ name: 1 });
    const products = await Product.find({ commerce: commerceId }).sort({ name: 1 });

    const cart = req.session.cart && req.session.cart.commerceId === String(commerceId) ? req.session.cart : null;
    const cartProductIds = cart ? cart.items.map((i) => i.productId) : [];

    const categoriesWithProducts = categories.map((cat) => ({
        name: cat.name,
        products: products
            .filter((p) => String(p.category) === String(cat._id))
            .map((p) => ({
                _id: p._id,
                name: p.name,
                description: p.description,
                price: p.price,
                image: p.image,
                inCart: cartProductIds.includes(String(p._id))
            }))
    }));

    const cartItems = cart ? cart.items : [];
    const subtotal = cartItems.reduce((sum, i) => sum + i.price, 0);

    res.render('client/catalog', {
        business: { _id: commerce._id, typeId: commerce.commerceType, name: commerce.name, logo: commerce.logo },
        categories: categoriesWithProducts,
        cartItems,
        subtotal: subtotal.toFixed(2)
    });
};

// ---------- Carrito (en sesión) ----------

const addToCart = async (req, res) => {
    const { productId } = req.params;

    const product = await Product.findById(productId);

    if (!product) {
        req.flash({ errorMessage: 'No se pudo agregar el producto. Vuelve a abrir el catálogo.' });
        return res.redirect('back');
    }

    const commerceId = String(product.commerce);

    if (!req.session.cart || req.session.cart.commerceId !== commerceId) {
        req.session.cart = { commerceId, items: [] };
    }

    const alreadyIn = req.session.cart.items.find((i) => i.productId === String(product._id));
    if (!alreadyIn) {
        req.session.cart.items.push({
            productId: String(product._id),
            name: product.name,
            price: product.price,
            image: product.image
        });
    }

    res.redirect(`/client/comercio/${commerceId}`);
};

const removeFromCart = (req, res) => {
    const { productId } = req.params;
    let commerceId = null;

    if (req.session.cart) {
        commerceId = req.session.cart.commerceId;
        req.session.cart.items = req.session.cart.items.filter((i) => i.productId !== productId);
        if (req.session.cart.items.length === 0) {
            delete req.session.cart;
        }
    }

    res.redirect(commerceId ? `/client/comercio/${commerceId}` : '/client/home');
};

// ---------- Checkout ----------

const showCheckout = async (req, res) => {
    const { id } = req.session.user;
    const cart = req.session.cart;

    if (!cart || cart.items.length === 0) {
        req.flash({ errorMessage: 'Tu carrito está vacío.' });
        return res.redirect('/client/home');
    }

    const Commerce = require('../models/roles/Commerce');
    const [addresses, commerce, setting] = await Promise.all([
        Address.find({ client: id }).sort({ createdAt: -1 }).lean(),
        Commerce.findById(cart.commerceId),
        Settings.findOne({ key: 'ITBIS' })
    ]);

    const itbisRate = setting ? setting.value : DEFAULT_ITBIS;
    const subtotal = cart.items.reduce((sum, i) => sum + i.price, 0);
    const itbisAmount = Number(((subtotal * itbisRate) / 100).toFixed(2));
    const total = Number((subtotal + itbisAmount).toFixed(2));

    res.render('client/checkout', {
        business: { _id: cart.commerceId, name: commerce.name, logo: commerce.logo },
        addresses,
        subtotal: subtotal.toFixed(2),
        itbis: itbisRate,
        total: total.toFixed(2)
    });
};

const placeOrder = async (req, res) => {
    const { id } = req.session.user;
    const { addressId } = req.body;
    const cart = req.session.cart;

    if (!cart || cart.items.length === 0) {
        req.flash({ errorMessage: 'Tu carrito está vacío.' });
        return res.redirect('/client/home');
    }

    if (!addressId) {
        req.flash({ errorMessage: 'Selecciona una dirección de entrega.' });
        return res.redirect('/client/checkout');
    }

    const address = await Address.findOne({ _id: addressId, client: id });
    if (!address) {
        req.flash({ errorMessage: 'Dirección no válida.' });
        return res.redirect('/client/checkout');
    }

    const setting = await Settings.findOne({ key: 'ITBIS' });
    const itbisRate = setting ? setting.value : DEFAULT_ITBIS;

    const subtotal = cart.items.reduce((sum, i) => sum + i.price, 0);
    const itbisAmount = Number(((subtotal * itbisRate) / 100).toFixed(2));
    const total = Number((subtotal + itbisAmount).toFixed(2));

    await Order.create({
        client: id,
        commerce: cart.commerceId,
        address: { name: address.name, description: address.description },
        items: cart.items.map((i) => ({
            product: i.productId,
            name: i.name,
            price: i.price,
            image: i.image,
            quantity: 1
        })),
        subtotal,
        itbis: itbisAmount,
        total,
        status: 'Pending'
    });

    delete req.session.cart;

    req.flash({ successMessage: 'Pedido realizado con éxito.' });
    res.redirect('/client/home');
};

// ---------- Perfil ----------

const showProfile = async (req, res) => {
    const { id } = req.session.user;
    const client = await Client.findById(id);

    res.render('client/profile', {
        user: {
            firstName: client.firstName,
            lastName: client.lastName,
            phone: client.phone,
            profilePhoto: client.profileImage
        }
    });
};

const updateProfile = async (req, res) => {
    const { id } = req.session.user;
    const { firstName, lastName, phone } = req.body;

    const client = await Client.findById(id);
    client.firstName = firstName;
    client.lastName = lastName;
    client.phone = phone;
    if (req.file) {
        client.profileImage = `/uploads/${req.file.filename}`;
    }
    await client.save();

    req.flash({ successMessage: 'Perfil actualizado.' });
    res.redirect('/client/profile');
};

// ---------- Pedidos ----------

// Agrupa los pedidos del cliente por estado, para las pestañas de la
// vista "Mis pedidos" (Pendientes / En proceso / Completados / Cancelados).
const myOrders = async (req, res) => {
    const { id } = req.session.user;

    const orders = await Order.find({ client: id })
        .populate('commerce', 'name logo')
        .populate('delivery', 'firstName lastName')
        .sort({ createdAt: -1 });

    const mapped = orders.map(mapOrderSummary);

    res.render('client/my-orders', {
        pendingOrders: mapped.filter((o) => o.status === 'pendiente'),
        inProgressOrders: mapped.filter((o) => o.status === 'proceso'),
        completedOrders: mapped.filter((o) => o.status === 'completado'),
        cancelledOrders: mapped.filter((o) => o.status === 'cancelado')
    });
};

const orderDetail = async (req, res) => {
    const { id } = req.session.user;

    const order = await Order.findOne({ _id: req.params.id, client: id })
        .populate('commerce', 'name logo')
        .populate('delivery', 'firstName lastName');

    if (!order) {
        req.flash({ errorMessage: 'Pedido no encontrado.' });
        return res.redirect('/client/orders');
    }

    res.render('client/orders-details', { order: mapOrderDetail(order) });
};

const confirmCancelOrder = async (req, res) => {
    const { id } = req.session.user;

    const order = await Order.findOne({ _id: req.params.id, client: id, status: 'Pending' });

    if (!order) {
        req.flash({ errorMessage: 'Este pedido ya no se puede cancelar (ya fue tomado por un delivery o ya se completó).' });
        return res.redirect(`/client/orders/${req.params.id}`);
    }

    res.render('client/orders-cancel-confirm', { orderId: order._id });
};

const cancelOrder = async (req, res) => {
    const { id } = req.session.user;

    // Solo se puede cancelar mientras sigue Pendiente (ningún delivery lo
    // ha aceptado todavía). Es una actualización condicional atómica para
    // evitar cancelar un pedido justo cuando un delivery lo está aceptando.
    const order = await Order.findOneAndUpdate(
        { _id: req.params.id, client: id, status: 'Pending' },
        { status: 'Cancelled' },
        { new: true }
    );

    if (!order) {
        req.flash({ errorMessage: 'Este pedido ya no se puede cancelar.' });
        return res.redirect(`/client/orders/${req.params.id}`);
    }

    req.flash({ successMessage: 'Pedido cancelado.' });
    res.redirect('/client/orders');
};

// ---------- Direcciones ----------

const listDirections = async (req, res) => {
    const { id } = req.session.user;
    const addresses = await Address.find({ client: id }).sort({ createdAt: -1 }).lean();
    res.render('client/directions/list', { addresses });
};

const newDirectionForm = (req, res) => res.render('client/directions/form', { address: null });

const editDirectionForm = async (req, res) => {
    const { id } = req.session.user;
    const address = await Address.findOne({ _id: req.params.id, client: id }).lean();

    if (!address) {
        req.flash({ errorMessage: 'Dirección no encontrada.' });
        return res.redirect('/client/directions');
    }

    res.render('client/directions/form', { address });
};

const createDirection = async (req, res) => {
    const { id } = req.session.user;
    const { name, description } = req.body;

    await Address.create({ name, description, client: id });
    res.redirect('/client/directions');
};

const updateDirection = async (req, res) => {
    const { id } = req.session.user;
    const { name, description } = req.body;

    const address = await Address.findOne({ _id: req.params.id, client: id });
    if (!address) {
        req.flash({ errorMessage: 'Dirección no encontrada.' });
        return res.redirect('/client/directions');
    }

    address.name = name;
    address.description = description;
    await address.save();

    res.redirect('/client/directions');
};

const confirmDeleteDirection = async (req, res) => {
    const { id } = req.session.user;
    const address = await Address.findOne({ _id: req.params.id, client: id }).lean();

    if (!address) {
        req.flash({ errorMessage: 'Dirección no encontrada.' });
        return res.redirect('/client/directions');
    }

    res.render('client/directions/confirm-delete', { address });
};

const deleteDirection = async (req, res) => {
    const { id } = req.session.user;
    await Address.deleteOne({ _id: req.params.id, client: id });
    res.redirect('/client/directions');
};

// ---------- Favoritos ----------

const listFavorites = async (req, res) => {
    const { id } = req.session.user;

    const favorites = await Favorite.find({ client: id }).populate('commerce', 'name logo');

    res.render('client/favorites', {
        favorites: favorites.map((f) => ({ _id: f.commerce._id, name: f.commerce.name, logo: f.commerce.logo }))
    });
};

const toggleFavorite = async (req, res) => {
    const { id } = req.session.user;
    const { commerceId } = req.params;

    const existing = await Favorite.findOne({ client: id, commerce: commerceId });

    if (existing) {
        await existing.deleteOne();
    } else {
        await Favorite.create({ client: id, commerce: commerceId });
    }

    res.redirect('back');
};

module.exports = {
    home,
    listComercios,
    catalog,
    addToCart,
    removeFromCart,
    showCheckout,
    placeOrder,
    showProfile,
    updateProfile,
    myOrders,
    orderDetail,
    confirmCancelOrder,
    cancelOrder,
    listDirections,
    newDirectionForm,
    editDirectionForm,
    createDirection,
    updateDirection,
    confirmDeleteDirection,
    deleteDirection,
    listFavorites,
    toggleFavorite
};