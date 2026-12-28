/**
 * Client per a la subscripció a esdeveniments de GraphQL
 * @author sergi.grau@fje.edu
 * @version 3.0 21.11.26
 */

const { createClient } = require('graphql-ws');
const WebSocket = require('ws');

const client = createClient({
    url: 'ws://localhost:4000/graphql',
    webSocketImpl: WebSocket
});

const unsubscribe = client.subscribe({
    query: `
        subscription {
            alumneAfegit {
                codi
                nom
            }
        }
    `
}, {
    next(result) {
        if (result.errors) {
            console.error('Error GraphQL:', result.errors);
            return;
        }
        console.log('Nou alumne:', result.data.alumneAfegit);
    },
    error(error) {
        console.error('Error de connexió:', error);
        process.exitCode = 1;
    },
    complete() {
        console.log('Subscripció finalitzada');
    }
});

process.once('SIGINT', () => {
    unsubscribe();
    client.dispose();
});
