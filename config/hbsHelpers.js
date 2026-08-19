// ============================================================
// ARCHIVO CORREGIDO: config/hbsHelpers.js - Helpers completos
// ============================================================

module.exports = {
    // ========== COMPARACIONES ==========
    eq: (a, b) => a === b,
    ne: (a, b) => a !== b,
    gt: (a, b) => a > b,
    gte: (a, b) => a >= b,
    lt: (a, b) => a < b,
    lte: (a, b) => a <= b,
    
    // ========== LÓGICA BOOLEANA ==========
    and: (...args) => args.slice(0, -1).every(x => x),
    or: (...args) => args.slice(0, -1).some(x => x),
    not: (a) => !a,
    
    // ========== STRINGS ==========
    uppercase: (str) => str && str.toUpperCase(),
    lowercase: (str) => str && str.toLowerCase(),
    capitalize: (str) => str && str.charAt(0).toUpperCase() + str.slice(1),
    
    // ========== NÚMEROS ==========
    add: (a, b) => a + b,
    subtract: (a, b) => a - b,
    multiply: (a, b) => a * b,
    divide: (a, b) => a / b,
    round: (num, decimals = 0) => Number(num).toFixed(decimals),
    
    // ========== ARRAYS ==========
    includes: (arr, item) => arr && arr.includes(item),
    length: (arr) => arr && arr.length,
    
    // ========== CONDICIONALES CON BLOQUE ==========
    if_eq: function(a, b, options) {
        return a === b ? options.fn(this) : options.inverse(this);
    },
    
    if_gt: function(a, b, options) {
        return a > b ? options.fn(this) : options.inverse(this);
    },
    
    if_lt: function(a, b, options) {
        return a < b ? options.fn(this) : options.inverse(this);
    },
    
    if_gte: function(a, b, options) {
        return a >= b ? options.fn(this) : options.inverse(this);
    },
    
    if_lte: function(a, b, options) {
        return a <= b ? options.fn(this) : options.inverse(this);
    },
    
    if_and: function(a, b, options) {
        return a && b ? options.fn(this) : options.inverse(this);
    },
    
    if_or: function(a, b, options) {
        return a || b ? options.fn(this) : options.inverse(this);
    },
    
    if_not: function(a, options) {
        return !a ? options.fn(this) : options.inverse(this);
    },
    
    // ========== FORMATO DE MONEDA ==========
    currency: (amount) => {
        if (!amount) return 'RD$ 0.00';
        return `RD$ ${Number(amount).toFixed(2)}`;
    },
    
    // ========== FORMATO DE ESTADO ==========
    statusBadge: (status) => {
        const badges = {
            'Pending': 'badge-warning',
            'InProgress': 'badge-info',
            'Completed': 'badge-success'
        };
        return badges[status] || 'badge-secondary';
    },
    
    statusText: (status) => {
        const texts = {
            'Pending': 'Pendiente',
            'InProgress': 'En Proceso',
            'Completed': 'Completado'
        };
        return texts[status] || status;
    },
    
    // ========== FORMATO DE FECHA ==========
    formatDate: (date) => {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('es-DO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },
    
    formatDateTime: (date) => {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('es-DO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },
    
    formatTime: (date) => {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleTimeString('es-DO', {
            hour: '2-digit',
            minute: '2-digit'
        });
    },
    
    // ========== RUTAS ÚTILES ==========
    clientRoute: (path) => `/client${path}`,
    businessRoute: (path) => `/business${path}`,
    deliveryRoute: (path) => `/delivery${path}`,
    adminRoute: (path) => `/admin${path}`,
    
    // ========== VALIDACIÓN ==========
    isEmail: (str) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(str);
    },
    
    // ========== TRUNCADO DE TEXTO ==========
    truncate: (str, length = 50) => {
        if (!str) return '';
        if (str.length > length) {
            return str.substring(0, length) + '...';
        }
        return str;
    },
    
    // ========== PLURALIZACIÓN ==========
    pluralize: function(count, singular, plural, options) {
        if (count === 1) {
            return singular;
        }
        return plural;
    },
    
    // ========== CONDICIONALES ÚTILES ==========
    isFavorite: (favoriteIds, itemId) => {
        return favoriteIds && favoriteIds.includes(String(itemId));
    },
    
    // ========== JSON STRINGIFY (Para debugging) ==========
    json: (obj) => JSON.stringify(obj, null, 2),
    
    // ========== PORCENTAJE (para barras de progreso) ==========
    percent: (part, total) => {
        if (!total) return 0;
        return Math.round((Number(part) / Number(total)) * 100);
    },

    // ========== CÁLCULO DE ITBIS ==========
    calculateITBIS: (amount, itbisPercentage) => {
        if (!amount || !itbisPercentage) return 0;
        return (amount * (itbisPercentage / 100)).toFixed(2);
    },
    
    calculateTotal: (subtotal, itbis) => {
        if (!subtotal || !itbis) return subtotal || 0;
        return (Number(subtotal) + Number(itbis)).toFixed(2);
    }
};