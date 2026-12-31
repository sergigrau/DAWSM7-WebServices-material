/**
 * Client gRPC bàsic: prova les dues operacions de consulta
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

// Creem el client (anomenat també "stub"): un objecte amb un mètode JS per
// cada `rpc` del servei, que s'encarrega d'enviar la petició pel cable i
// convertir la resposta binària en un objecte JS. Cal indicar l'adreça del
// servidor (host:port) i les credencials de transport (aquí, sense xifrar).
const client = new alumnesProto.AlumnesService(
    'localhost:50051',
    grpc.credentials.createInsecure()
);

// Petició unary: enviem un missatge buit `{}` (el .proto exigeix enviar algun
// missatge, encara que no porti dades) i rebem la llista sencera en un únic callback.
client.ObtenirAlumnes({}, (error, resposta) => {
    if (error) return console.error('Error:', error.message);
    console.log('Tots els alumnes:', resposta.alumnes);
});

// Petició unary amb paràmetre: enviem el codi i rebem un únic alumne.
// Fixeu-vos que l'objecte `{ codi: 2 }` ha de respectar els noms de camp
// definits al .proto (`CodiAlumne { int32 codi = 1; }`).
client.ObtenirAlumne({ codi: 2 }, (error, resposta) => {
    if (error) return console.error('Error:', error.message);
    console.log('Alumne amb codi 2:', resposta);
});

// Exemple de codi que no existeix, per veure com arriba l'error.
// `error.code` és el valor numèric de `grpc.status` (5 = NOT_FOUND) i
// `error.details` és el missatge descriptiu que ha enviat el servidor.
client.ObtenirAlumne({ codi: 99 }, (error, resposta) => {
    if (error) {
        console.log(`Error esperat -> codi: ${error.code}, missatge: ${error.details}`);
        return;
    }
    console.log(resposta);
});
