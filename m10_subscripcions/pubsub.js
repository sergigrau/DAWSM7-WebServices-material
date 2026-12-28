// Conjunt de totes les subscripcions actives.
/**
 * Back-end amb graphql, es pot provar amb POSTMAN o curl
 * @author sergi.grau@fje.edu
 * @version 3.0 21.11.26
 */
const subscribers = new Set();

function asyncIterator() {
    // Cua dels esdeveniments que encara no s'han consumit.
    const queue = [];
    // Promeses next() que estan esperant el proper esdeveniment.
    const pending = [];
    let closed = false;

    // Rep un esdeveniment i el lliura directament si hi ha una petició next()
    // pendent; altrament, el desa a la cua.
    const subscriber = event => {
        if (pending.length > 0) {
            pending.shift()({ value: event, done: false });
        } else {
            queue.push(event);
        }
    };

    // Afegeix aquesta subscripció al conjunt de subscriptors.
    subscribers.add(subscriber);

    // Finalitza la subscripció i elimina-la del conjunt.
    function close() {
        if (closed) return;
        closed = true;
        subscribers.delete(subscriber);
        // Completa totes les peticions next() que continuen esperant.
        while (pending.length > 0) {
            pending.shift()({ value: undefined, done: true });
        }
    }

    return {
        // Permet utilitzar aquest objecte amb el protocol d'iteració asíncrona.
        [Symbol.asyncIterator]() {
            return this;
        },
        // Retorna el següent esdeveniment, o espera que n'arribi un.
        next() {
            if (queue.length > 0) {
                return Promise.resolve({ value: queue.shift(), done: false });
            }
            if (closed) {
                return Promise.resolve({ value: undefined, done: true });
            }
            return new Promise(resolve => pending.push(resolve));
        },
        // Tanca l'iterador quan el consumidor deixa la subscripció.
        return() {
            close();
            return Promise.resolve({ value: undefined, done: true });
        },
        // Tanca l'iterador i propaga l'error al consumidor.
        throw(error) {
            close();
            return Promise.reject(error);
        }
    };
}

// Envia un esdeveniment a totes les subscripcions actives.
function publish(event) {
    for (const subscriber of subscribers) {
        subscriber(event);
    }
}

// Exporta les funcions per crear subscripcions i publicar esdeveniments.
module.exports = { asyncIterator, publish };
