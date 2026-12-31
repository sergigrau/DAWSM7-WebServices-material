/**
 * Servidor gRPC complet: CRUD d'alumnes (totes les operacions són RPC unary)
 * @author sergi.grau@fje.edu
 */
// npm install @grpc/grpc-js @grpc/proto-loader
const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

const packageDefinition = protoLoader.loadSync(
    path.join(__dirname, 'alumnes.proto'),
    { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true }
);
const alumnesProto = grpc.loadPackageDefinition(packageDefinition).alumnes;

let alumnes = [
    { codi: 1, nom: 'SERGI' },
    { codi: 2, nom: 'ANNA' },
    { codi: 3, nom: 'JOAN' }
];
let seguentCodi = 4;

function obtenirAlumnes(call, callback) {
    callback(null, { alumnes });
}

function obtenirAlumne(call, callback) {
    const alumne = alumnes.find(a => a.codi === call.request.codi);
    if (!alumne) return callback({ code: grpc.status.NOT_FOUND, message: 'Alumne no trobat' });
    callback(null, alumne);
}

function afegirAlumne(call, callback) {
    const nom = call.request.nom;
    if (!nom) {
        // INVALID_ARGUMENT (valor 3) és l'equivalent gRPC d'un 400 Bad Request:
        // la petició és sintàcticament correcta (compleix el .proto) però les
        // dades no són vàlides des del punt de vista de la lògica de negoci.
        return callback({ code: grpc.status.INVALID_ARGUMENT, message: 'El nom és obligatori' });
    }
    // Com que no tenim base de dades, assignem el codi nosaltres mateixos
    // (a REST/GraphQL d'aquest repo també ho fa el servidor, mai el client)
    const nouAlumne = { codi: seguentCodi++, nom };
    alumnes.push(nouAlumne);
    callback(null, nouAlumne);
}

function modificarAlumne(call, callback) {
    const alumne = alumnes.find(a => a.codi === call.request.codi);
    if (!alumne) return callback({ code: grpc.status.NOT_FOUND, message: 'Alumne no trobat' });
    alumne.nom = call.request.nom;
    callback(null, alumne);
}

// Decisió de disseny: en lloc de llençar un error quan l'alumne no existeix,
// retornem sempre una resposta `Confirmacio` amb `exit: false`. És una
// alternativa vàlida a fer servir `NOT_FOUND` (com a `obtenirAlumne`); cal
// triar-ne una i ser-hi consistent a tot el servei.
function esborrarAlumne(call, callback) {
    const index = alumnes.findIndex(a => a.codi === call.request.codi);
    if (index === -1) {
        return callback(null, { exit: false, missatge: 'Alumne no trobat' });
    }
    alumnes.splice(index, 1);
    callback(null, { exit: true, missatge: 'Alumne esborrat correctament' });
}

// Un mateix `addService` pot registrar tants mètodes com calgui: gRPC exigeix
// que TOTS els mètodes declarats a `AlumnesService` dins el .proto tinguin
// una implementació aquí (si en falta un, el servidor no arrenca).
const server = new grpc.Server();
server.addService(alumnesProto.AlumnesService.service, {
    ObtenirAlumnes: obtenirAlumnes,
    ObtenirAlumne: obtenirAlumne,
    AfegirAlumne: afegirAlumne,
    ModificarAlumne: modificarAlumne,
    EsborrarAlumne: esborrarAlumne
});

const PORT = 50052;
server.bindAsync(`0.0.0.0:${PORT}`, grpc.ServerCredentials.createInsecure(), () => {
    console.log(`Servidor gRPC executant-se al port ${PORT}`);
});
