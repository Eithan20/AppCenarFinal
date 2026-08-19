// Con requerir este archivo una sola vez (desde app.js) se registran los
// cuatro discriminadores de User. Los controllers pueden seguir
// requiriendo cada archivo de rol individualmente si necesitan el modelo
// específico (por ejemplo, User.discriminators.Commerce).
require('./Client');
require('./Delivery');
require('./Commerce');
require('./Admin');