const Order = require('../models/Order');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Commerce = require('../models/roles/Commerce');
const Delivery = require('../models/roles/Delivery');
const { mapOrderSummary, mapOrderDetail } = require('../utils/mapOrder');

// ---------- Home (pedidos del comercio) ----------

const home = async (req, res) => {
    const { id } = req.session.user;

    const orders = await Order.find({ commerce: id })
        .populate('commerce', 'name logo')
        .sort({ createdAt: -1 });

    res.render('business/home', { orders: orders.map(mapOrderSummary) });
};

const orderDetail = async (req, res) => {
    const { id } = req.session.user;

    const order = await Order.findOne({ _id: req.params.id, commerce: id }).populate('commerce', 'name logo');

    if (!order) {
        req.flash({ errorMessage: 'Pedido no encontrado.' });
        return res.redirect('/business/home');
    }

    const mapped = mapOrderDetail(order);
    mapped.isPending = order.status === 'Pending';
    res.render('business/order-details', { order: mapped });
};

const assignDelivery = async (req, res) => {
    const { id } = req.session.user;

    const order = await Order.findOne({ _id: req.params.id, commerce: id });

    if (!order || order.status !== 'Pending') {
        req.flash({ errorMessage: 'Este pedido ya no está pendiente.' });
        return res.redirect(`/business/pedido/${req.params.id}`);
    }

    const Delivery = require('../models/roles/Delivery');

    // busca un delivery disponible y lo marca ocupado en una sola operación
    // atómica, para que dos comercios no tomen el mismo delivery a la vez
    const availableDelivery = await Delivery.findOneAndUpdate(
        { isActive: true, isBusy: false },
        { isBusy: true },
        { new: true }
    );

    if (!availableDelivery) {
        req.flash({ errorMessage: 'No hay ningún delivery disponible en este momento. Intenta más tarde.' });
        return res.redirect(`/business/pedido/${req.params.id}`);
    }

    order.delivery = availableDelivery._id;
    order.status = 'InProgress';
    await order.save();

    req.flash({ successMessage: 'Delivery asignado. El pedido está en proceso.' });
    res.redirect(`/business/pedido/${req.params.id}`);
};

// ---------- Perfil ----------

const showProfile = async (req, res) => {
    const { id } = req.session.user;
    const commerce = await Commerce.findById(id);

    res.render('business/profile', {
        business: {
            logo: commerce.logo,
            openTime: commerce.openingTime,
            closeTime: commerce.closingTime,
            phone: commerce.phone,
            email: commerce.email
        }
    });
};

const updateProfile = async (req, res) => {
    const { id } = req.session.user;
    const { openTime, closeTime, phone, email } = req.body;

    const commerce = await Commerce.findById(id);
    commerce.openingTime = openTime;
    commerce.closingTime = closeTime;
    commerce.phone = phone;
    commerce.email = email.toLowerCase();
    if (req.file) {
        commerce.logo = `/uploads/${req.file.filename}`;
    }
    await commerce.save();

    req.flash({ successMessage: 'Perfil actualizado.' });
    res.redirect('/business/profile');
};

// ---------- Categorías ----------

const listCategories = async (req, res) => {
    const { id } = req.session.user;

    const [categories, productCounts] = await Promise.all([
        Category.find({ commerce: id }).sort({ name: 1 }),
        Product.aggregate([
            { $match: { commerce: id } },
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ])
    ]);

    const countByCategory = new Map(productCounts.map((c) => [String(c._id), c.count]));

    res.render('business/categories/list', {
        categories: categories.map((c) => ({
            _id: c._id,
            name: c.name,
            description: c.description,
            productCount: countByCategory.get(String(c._id)) || 0
        }))
    });
};

const newCategoryForm = (req, res) => res.render('business/categories/form', { category: null });

const editCategoryForm = async (req, res) => {
    const { id } = req.session.user;
    const category = await Category.findOne({ _id: req.params.id, commerce: id }).lean();

    if (!category) {
        req.flash({ errorMessage: 'Categoría no encontrada.' });
        return res.redirect('/business/categories');
    }

    res.render('business/categories/form', { category });
};

const createCategory = async (req, res) => {
    const { id } = req.session.user;
    const { name, description } = req.body;

    await Category.create({ name, description, commerce: id });
    res.redirect('/business/categories');
};

const updateCategory = async (req, res) => {
    const { id } = req.session.user;
    const { name, description } = req.body;

    const category = await Category.findOne({ _id: req.params.id, commerce: id });
    if (!category) {
        req.flash({ errorMessage: 'Categoría no encontrada.' });
        return res.redirect('/business/categories');
    }

    category.name = name;
    category.description = description;
    await category.save();

    res.redirect('/business/categories');
};

const confirmDeleteCategory = async (req, res) => {
    const { id } = req.session.user;
    const category = await Category.findOne({ _id: req.params.id, commerce: id }).lean();

    if (!category) {
        req.flash({ errorMessage: 'Categoría no encontrada.' });
        return res.redirect('/business/categories');
    }

    res.render('business/categories/confirm-delete', { category });
};

const deleteCategory = async (req, res) => {
    const { id } = req.session.user;

    const hasProducts = await Product.exists({ category: req.params.id, commerce: id });
    if (hasProducts) {
        req.flash({ errorMessage: 'No puedes eliminar una categoría que tiene productos asignados.' });
        return res.redirect('/business/categories');
    }

    await Category.deleteOne({ _id: req.params.id, commerce: id });
    res.redirect('/business/categories');
};

// ---------- Productos ----------

const listProducts = async (req, res) => {
    const { id } = req.session.user;
    const products = await Product.find({ commerce: id }).populate('category', 'name').sort({ name: 1 });

    res.render('business/products/list', {
        products: products.map((p) => ({
            _id: p._id,
            name: p.name,
            description: p.description,
            price: p.price,
            image: p.image,
            categoryName: p.category && p.category.name
        }))
    });
};

const newProductForm = async (req, res) => {
    const { id } = req.session.user;
    const categories = await Category.find({ commerce: id }).sort({ name: 1 }).lean();
    res.render('business/products/form', { product: null, categories });
};

const editProductForm = async (req, res) => {
    const { id } = req.session.user;

    const [product, categories] = await Promise.all([
        Product.findOne({ _id: req.params.id, commerce: id }).lean(),
        Category.find({ commerce: id }).sort({ name: 1 }).lean()
    ]);

    if (!product) {
        req.flash({ errorMessage: 'Producto no encontrado.' });
        return res.redirect('/business/products');
    }

    res.render('business/products/form', { product, categories });
};

const createProduct = async (req, res) => {
    const { id } = req.session.user;
    const { name, description, price, category } = req.body;

    await Product.create({
        name,
        description,
        price,
        category,
        commerce: id,
        image: req.file ? `/uploads/${req.file.filename}` : null
    });

    res.redirect('/business/products');
};

const updateProduct = async (req, res) => {
    const { id } = req.session.user;
    const { name, description, price, category } = req.body;

    const product = await Product.findOne({ _id: req.params.id, commerce: id });
    if (!product) {
        req.flash({ errorMessage: 'Producto no encontrado.' });
        return res.redirect('/business/products');
    }

    product.name = name;
    product.description = description;
    product.price = price;
    product.category = category;
    if (req.file) {
        product.image = `/uploads/${req.file.filename}`;
    }
    await product.save();

    res.redirect('/business/products');
};

const confirmDeleteProduct = async (req, res) => {
    const { id } = req.session.user;
    const product = await Product.findOne({ _id: req.params.id, commerce: id }).lean();

    if (!product) {
        req.flash({ errorMessage: 'Producto no encontrado.' });
        return res.redirect('/business/products');
    }

    res.render('business/products/confirm-delete', { product });
};

const deleteProduct = async (req, res) => {
    const { id } = req.session.user;
    await Product.deleteOne({ _id: req.params.id, commerce: id });
    res.redirect('/business/products');
};

module.exports = {
    home,
    orderDetail,
    assignDelivery,
    showProfile,
    updateProfile,
    listCategories,
    newCategoryForm,
    editCategoryForm,
    createCategory,
    updateCategory,
    confirmDeleteCategory,
    deleteCategory,
    listProducts,
    newProductForm,
    editProductForm,
    createProduct,
    updateProduct,
    confirmDeleteProduct,
    deleteProduct
};