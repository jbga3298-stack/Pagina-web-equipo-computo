// Error "esperado": lleva un código HTTP y un mensaje seguro para mostrar al cliente.
class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

module.exports = HttpError;
