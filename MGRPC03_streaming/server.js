/**
 * Servidor gRPC amb els 4 tipus de RPC (unary, server streaming,
 * client streaming i bidirectional streaming)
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

// --- 1. UNARY: igual que als exercicis anteriors ---
function obtenirAlumne(call, callback) {
    const alumne = alumnes.find(a => a.codi === call.request.codi);
    if (!alumne) return callback({ code: grpc.status.NOT_FOUND, message: 'Alumne no trobat' });
    callback(null, alumne);
}

// --- 2. SERVER STREAMING ---
// Com que la resposta és `stream Alumne` al .proto, la funció ja NO rep
// `callback`: només rep `call`, que ara representa el flux de SORTIDA.
// Fem servir `call.write(...)` tantes vegades com calgui (cada crida envia
// immediatament un missatge pel canal HTTP/2 obert, sense esperar les altres)
// i acabem sempre amb `call.end()` perquè el client sàpiga que no arribaran
// més dades (si no el cridéssim, el client es quedaria esperant per sempre).
function obtenirAlumnesStream(call) {
    let i = 0;
    const interval = setInterval(() => {
        if (i >= alumnes.length) {
            clearInterval(interval);
            call.end(); // tanquem el flux: no hi haurà més dades
            return;
        }
        call.write(alumnes[i]); // enviem un alumne cada cop, simulant dades que arriben a poc a poc
        i++;
    }, 300);
}

// --- 3. CLIENT STREAMING ---
// Aquí és el client qui envia múltiples missatges (`stream NouAlumne` al
// .proto): la funció SÍ torna a rebre `callback`, perquè la resposta
// (`ResumAfegits`) és única. `call` es comporta aquí com un flux d'ENTRADA:
// ens hi subscrivim amb esdeveniments de Node.js (`EventEmitter`):
// - `'data'`  -> arriba cada missatge que envia el client, un per un
// - `'end'`   -> el client ha cridat `call.end()`: ja no n'arribaran més,
//               és el moment de respondre amb el resum acumulat
function afegirAlumnesStream(call, callback) {
    const afegits = [];
    call.on('data', (nouAlumne) => {
        const alumne = { codi: seguentCodi++, nom: nouAlumne.nom };
        alumnes.push(alumne);
        afegits.push(alumne);
        console.log(`[servidor] alumne rebut: ${alumne.nom}`);
    });
    call.on('end', () => {
        callback(null, { total: afegits.length, afegits });
    });
}

// --- 4. BIDIRECTIONAL STREAMING ---
// Combinació dels dos anteriors: `call` és alhora flux d'entrada (`on('data')`)
// i de sortida (`write`). Client i servidor poden escriure en qualsevol
// moment, sense esperar-se mútuament: és un canal obert en ambdues
// direccions, ideal per a xats o notificacions en temps real (equivalent
// gRPC de les subscripcions de GraphQL per WebSocket, vegeu
// [MGraphQL10_subscripcions](../MGraphQL10_subscripcions/README.md) — amb la
// diferència que allà cal muntar un servidor WebSocket a banda, mentre que
// aquí el mateix canal HTTP/2 de gRPC ja ho permet nativament).
function chatAlumnes(call) {
    call.on('data', (missatge) => {
        console.log(`[servidor] rebut de ${missatge.autor}: ${missatge.text}`);
        // Responem immediatament pel mateix canal, sense esperar que el client acabi d'enviar
        call.write({ autor: 'Servidor', text: `Eco: ${missatge.text}` });
    });
    call.on('end', () => {
        // El client ha tancat la seva banda d'escriptura: tanquem la nostra també
        call.end();
    });
}

const server = new grpc.Server();
server.addService(alumnesProto.AlumnesStreamService.service, {
    ObtenirAlumne: obtenirAlumne,
    ObtenirAlumnesStream: obtenirAlumnesStream,
    AfegirAlumnesStream: afegirAlumnesStream,
    ChatAlumnes: chatAlumnes
});

const PORT = 50053;
server.bindAsync(`0.0.0.0:${PORT}`, grpc.ServerCredentials.createInsecure(), () => {
    console.log(`Servidor gRPC executant-se al port ${PORT}`);
});
