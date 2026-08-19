const STATUS_MAP = {
    Pending: { css: 'pendiente', label: 'Pendiente' },
    InProgress: { css: 'proceso', label: 'En proceso' },
    Completed: { css: 'completado', label: 'Completado' },
    Cancelled: { css: 'cancelado', label: 'Cancelado' }
};

const PLACEHOLDER_IMAGE = '/img/product-placeholder.svg';

const getDeliveryName = (order) => {
    if (!order.delivery || typeof order.delivery !== 'object') {
        return null;
    }
    return `${order.delivery.firstName} ${order.delivery.lastName}`;
};

const mapOrderSummary = (order) => {
    const statusInfo = STATUS_MAP[order.status] || { css: 'pendiente', label: order.status };
    return {
        _id: order._id,
        status: statusInfo.css,
        statusLabel: statusInfo.label,
        business: { name: order.commerce.name, logo: order.commerce.logo || PLACEHOLDER_IMAGE },
        deliveryName: getDeliveryName(order),
        total: Number(order.total).toFixed(2),
        productCount: order.items.length,
        date: order.createdAt.toISOString(),
        time: order.createdAt.toISOString()
    };
};

const mapOrderDetail = (order, options = {}) => {
    const statusInfo = STATUS_MAP[order.status] || { css: 'pendiente', label: order.status };

    return {
        _id: order._id,
        status: statusInfo.css,
        statusLabel: statusInfo.label,
        business: { name: order.commerce.name, logo: order.commerce.logo || PLACEHOLDER_IMAGE },
        deliveryName: getDeliveryName(order),
        date: order.createdAt.toISOString(),
        time: order.createdAt.toISOString(),
        products: order.items.map((item) => ({
            name: item.name,
            price: Number(item.price * item.quantity).toFixed(2),
            image: item.image || PLACEHOLDER_IMAGE
        })),
        total: Number(order.total).toFixed(2),
        isPending: order.status === 'Pending',
        isInProgress: order.status === 'InProgress',
        isCompleted: order.status === 'Completed',
        isCancelled: order.status === 'Cancelled',
        address: options.address || null
    };
};

module.exports = { mapOrderSummary, mapOrderDetail, STATUS_MAP, PLACEHOLDER_IMAGE };