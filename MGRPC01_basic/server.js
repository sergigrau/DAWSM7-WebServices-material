/**
 * Servidor gRPC bàsic: consulta d'alumnes (RPC unary)
 * @author sergi.grau@fje.edu
 */
// npm install @grpc/grpc-js @grpc/proto-loader
const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');

// 1. Carreguem el fitxer .proto en temps d'execució (sense generar codi amb `protoc`).
//    En un projecte "real" sovint es fa servir `protoc` per generar codi (stubs)
//    a partir del .proto en temps de compilació; aquí, per simplicitat didàctica,
//    `@grpc/proto-loader` el llegeix dinàmicament cada vegada que arrenca el programa.
//    Opcions rellevants:
//    - keepCase: true  -> respecta els noms de camp tal com estan al .proto (sense passar-los a camelCase)
//    - longs: String   -> els enters de 64 bits es representen com a String (evita pèrdua de precisió en JS)
//    - enums: String   -> els `enum` es representen amb el seu nom en lloc del número
//    - defaults: true  -> inclou els valors per defecte encara que no s'hagin establert
const packageDefinition = protoLoader.loadSync(
    path.join(__dirname, 'alumnes.proto'),
    { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true }
);
// 2. Convertim la definició carregada en un objecte JavaScript amb el servei i els missatges.
//    `.alumnes` és el `package` declarat al .proto (`package alumnes;`).
const alumnesProto = grpc.loadPackageDefinition(packageDefinition).alumnes;

let alumnes = [
    { codi: 1, nom: 'SERGI' },
    { codi: 2, nom: 'ANNA' },
    { codi: 3, nom: 'JOAN' }
];

// Cada mètode del .proto (en ser "unary") es correspon amb una funció que rep
// exactament dos arguments: `(call, callback)`.
// - `call.request` conté les dades ja desserialitzades que ha enviat el client
//   (l'objecte JS equivalent al missatge protobuf, gràcies al proto-loader)
// - `callback(error, resposta)` és la manera de respondre: si `error` és
//   `null`/`undefined` s'envia `resposta`; si no, el client rebrà l'error.
//   És equivalent a `res.send(...)` (REST) o a retornar/llençar dins un
//   resolver (GraphQL), però aquí no hi ha cap `req`/`res` d'Express pel mig.
function obtenirAlumnes(call, callback) {
    callback(null, { alumnes });
}

function obtenirAlumne(call, callback) {
    const alumne = alumnes.find(a => a.codi === call.request.codi);
    if (!alumne) {
        // gRPC no fa servir codis HTTP (404, 400...) sinó els seus propis `status`,
        // definits a `grpc.status` (un enter + un missatge descriptiu).
        // `NOT_FOUND` (valor 5) és el més semblant a un 404 de REST.
        return callback({ code: grpc.status.NOT_FOUND, message: 'Alumne no trobat' });
    }
    callback(null, alumne);
}

// 3. Creem el servidor gRPC i hi "enganxem" la implementació del servei:
//    `addService` rep la definició del servei (generada pel proto-loader) i un
//    objecte que mapeja cada nom de mètode del .proto a la seva funció JS.
//    Si oblidéssim implementar un mètode declarat al .proto, gRPC respondria
//    amb l'error `UNIMPLEMENTED` en cridar-lo.
const server = new grpc.Server();
server.addService(alumnesProto.AlumnesService.service, {
    ObtenirAlumnes: obtenirAlumnes,
    ObtenirAlumne: obtenirAlumne
});

// A diferència d'Express (que escolta HTTP/1.1), un servidor gRPC escolta
// connexions HTTP/2. `createInsecure()` vol dir sense xifrar (sense TLS),
// només apte per a desenvolupament local.
const PORT = 50051;
server.bindAsync(`0.0.0.0:${PORT}`, grpc.ServerCredentials.createInsecure(), () => {
    console.log(`Servidor gRPC executant-se al port ${PORT}`);
});
