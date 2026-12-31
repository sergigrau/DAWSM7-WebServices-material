/**
 * Client gRPC complet: prova encadenada de totes les operacions CRUD
 * @author sergi.grau@fje.edu
 */
const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const packageDefinition = protoLoader.loadSync(
    path.join(__dirname, 'alumnes.proto'),
    { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true }
);
const alumnesProto = grpc.loadPackageDefinition(packageDefinition).alumnes;

const client = new alumnesProto.AlumnesService(
    'localhost:50052',
    grpc.credentials.createInsecure()
);

// Encadenem les crides dins els callbacks (en lloc de llançar-les totes de
// cop) perquè cada operació depèn del resultat de l'anterior (per exemple,
// `ModificarAlumne` necessita el `codi` que ha retornat `AfegirAlumne`):
// 1. Llistem -> 2. Afegim -> 3. Modifiquem -> 4. Esborrem -> 5. Tornem a llistar
client.ObtenirAlumnes({}, (err, resposta) => {
    console.log('1. Alumnes inicials:', resposta.alumnes);

    client.AfegirAlumne({ nom: 'PERE' }, (err, nouAlumne) => {
        if (err) return console.error('Error en afegir:', err.details);
        console.log('2. Alumne afegit:', nouAlumne);

        client.ModificarAlumne({ codi: nouAlumne.codi, nom: 'PERE MODIFICAT' }, (err, alumneModificat) => {
            if (err) return console.error('Error en modificar:', err.details);
            console.log('3. Alumne modificat:', alumneModificat);

            client.EsborrarAlumne({ codi: 1 }, (err, confirmacio) => {
                console.log('4. Resultat de l\'esborrat:', confirmacio);

                client.ObtenirAlumnes({}, (err, resposta) => {
                    console.log('5. Alumnes finals:', resposta.alumnes);
                });
            });
        });
    });
});

// Exemple d'error de validació: afegir un alumne sense nom
client.AfegirAlumne({ nom: '' }, (err, resposta) => {
    if (err) {
        console.log(`Error esperat -> codi: ${err.code}, missatge: ${err.details}`);
    }
});
