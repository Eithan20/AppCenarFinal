// Habilita el botón "Pedir" del checkout solo cuando el cliente ha
// seleccionado una dirección de entrega.
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.toast').forEach((el) => {
        new bootstrap.Toast(el).show();
    });

    const checkoutForm = document.getElementById('checkoutForm');
    if (!checkoutForm) return;

    const submitBtn = checkoutForm.querySelector('.checkout-submit');
    const radios = checkoutForm.querySelectorAll('input[name="addressId"]');

    radios.forEach((radio) => {
        radio.addEventListener('change', () => {
            submitBtn.disabled = !checkoutForm.querySelector('input[name="addressId"]:checked');
        });
    });
});