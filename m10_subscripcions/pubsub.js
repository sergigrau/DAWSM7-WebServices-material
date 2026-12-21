const subscribers = new Set();

function asyncIterator() {
    const queue = [];
    const pending = [];
    let closed = false;

    const subscriber = event => {
        if (pending.length > 0) {
            pending.shift()({ value: event, done: false });
        } else {
            queue.push(event);
        }
    };

    subscribers.add(subscriber);

    function close() {
        if (closed) return;
        closed = true;
        subscribers.delete(subscriber);
        while (pending.length > 0) {
            pending.shift()({ value: undefined, done: true });
        }
    }

    return {
        [Symbol.asyncIterator]() {
            return this;
        },
        next() {
            if (queue.length > 0) {
                return Promise.resolve({ value: queue.shift(), done: false });
            }
            if (closed) {
                return Promise.resolve({ value: undefined, done: true });
            }
            return new Promise(resolve => pending.push(resolve));
        },
        return() {
            close();
            return Promise.resolve({ value: undefined, done: true });
        },
        throw(error) {
            close();
            return Promise.reject(error);
        }
    };
}

function publish(event) {
    for (const subscriber of subscribers) {
        subscriber(event);
    }
}

module.exports = { asyncIterator, publish };
