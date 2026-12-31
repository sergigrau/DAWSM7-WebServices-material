/**
 * Servidor gRPC amb autenticació JWT: Login + servei protegit
 * @author sergi.grau@fje.edu
 */
// npm install @grpc/grpc-js @grpc/proto-loader jsonwebtoken
const path = require('path');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const jwt = require('jsonwebtoken');

const packageDefinition = protoLoader.loadSync(
    path.join(__dirname, 'alumnes.proto'),
    { keepCase: true, longs: String, enums: String, defaults: true, oneofs: true }
);
const alumnesProto = grpc.loadPackageDefinition(packageDefinition).alumnes;

const SECRET = 'clau';

const usuaris = [
    { id: 1, nom: 'Sergi', password: '1234' },
    { id: 2, nom: 'Joan', password: '5678' }
];

let alumnes = [
    { codi: 1, nom: 'SERGI' },
    { codi: 2, nom: 'ANNA' },
    { codi: 3, nom: 'JOAN' }
];

// gRPC no té un "middleware" global com Express (`app.use(...)`): cal
// comprovar l'autenticació a cada mètode protegit. Aquesta funció actua com
// un petit "interceptor manual" reutilitzable: llegeix el token de les
// `metadata` (equivalent gRPC de les capçaleres HTTP, com `Authorization` a
// REST) i el valida amb `jsonwebtoken`, exactament la mateixa llibreria que
// `MREST04_JWT.js`.
function requireAuth(call) {
    // `call.metadata` és una instància de `grpc.Metadata`: un diccionari
    // clau -> array de valors (una mateixa clau pot repetir-se). Les claus
    // s'escriuen sempre en minúscules.
    const valors = call.metadata.get('authorization');
    if (valors.length === 0) {
        throw { code: grpc.status.UNAUTHENTICATED, message: 'Falta la metadata "authorization"' };
    }
    // Seguim la mateixa convenció que a REST: "Bearer <token>"
    const token = valors[0].replace(/^Bearer\s+/i, '');
    try {
        return jwt.verify(token, SECRET); // retorna el payload (sub, usuari...)
    } catch (err) {
        // `jwt.verify` llença una excepció si el token no és vàlid o ha caducat
        throw { code: grpc.status.UNAUTHENTICATED, message: 'Token invàlid o caducat' };
    }
}

// Login NO necessita `requireAuth`: és l'operació que dona accés, per tant
// ha de ser pública. Si les credencials són correctes, generem un JWT igual
// que faria qualsevol API REST amb `jsonwebtoken`.
function login(call, callback) {
    const { nom, password } = call.request;
    const usuari = usuaris.find(u => u.nom === nom && u.password === password);
    if (!usuari) {
        return callback({ code: grpc.status.UNAUTHENTICATED, message: 'Credencials incorrectes' });
    }
    const token = jwt.sign({ sub: usuari.id, usuari: usuari.nom }, SECRET, { expiresIn: '3h' });
    callback(null, { access_token: token });
}

// Mètode protegit: primer validem el token (si falla, `requireAuth` llença
// una excepció que capturem i convertim en un error gRPC) i només si tot va
// bé retornem les dades.
function obtenirAlumnes(call, callback) {
    try {
        const usuariAutenticat = requireAuth(call);
        console.log(`Petició autenticada de: ${usuariAutenticat.usuari}`);
        callback(null, { alumnes });
    } catch (error) {
        callback(error);
    }
}

// Un mateix servidor (mateix port) pot exposar diversos `service` diferents
// definits al mateix .proto: aquí `AuthService` (públic) i
// `AlumnesSegurService` (protegit) conviuen al mateix `grpc.Server`.
const server = new grpc.Server();
server.addService(alumnesProto.AuthService.service, { Login: login });
server.addService(alumnesProto.AlumnesSegurService.service, { ObtenirAlumnes: obtenirAlumnes });

const PORT = 50054;
server.bindAsync(`0.0.0.0:${PORT}`, grpc.ServerCredentials.createInsecure(), () => {
    console.log(`Servidor gRPC executant-se al port ${PORT}`);
});
