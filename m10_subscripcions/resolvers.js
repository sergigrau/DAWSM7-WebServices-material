/**
 * Back-end amb graphql, es pot provar amb POSTMAN o curl
 * @author sergi.grau@fje.edu
 * @version 3.0 21.11.26
 */
const { asyncIterator, publish } = require('./pubsub');

const alumnes = [
    { codi: '1', nom: 'SERGI' },
    { codi: '2', nom: 'ANNA' },
    { codi: '3', nom: 'JOAN' }
];
let nextCodi = 4;

function createResolvers() {
    return {
        obtenirAlumnes() {
            return alumnes;
        },
        afegirAlumne({ nom }) {
            const alumne = { codi: String(nextCodi++), nom };
            alumnes.push(alumne);
            publish({ alumneAfegit: alumne });
            return alumne;
        },
        alumneAfegit() {
            return asyncIterator();
        }
    };
}

module.exports = { createResolvers };
