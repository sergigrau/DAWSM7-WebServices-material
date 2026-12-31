/**
 * Client gRPC: login, crida protegida amb token i exemples d'error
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

const credencials = grpc.credentials.createInsecure();
const authClient = new alumnesProto.AuthService('localhost:50054', credencials);
const alumnesClient = new alumnesProto.AlumnesSegurService('localhost:50054', credencials);

function login(nom, password) {
    return new Promise((resolve, reject) => {
        authClient.Login({ nom, password }, (err, resposta) => {
            if (err) return reject(err);
            resolve(resposta.access_token);
        });
    });
}

// Les `metadata` són l'equivalent gRPC de les capçaleres HTTP: qualsevol
// informació que no forma part del missatge protobuf (tokens, idiomes,
// identificadors de traça...) hi viatja per sota. El tercer argument de la
// crida (`metadata`) és opcional: si no l'indiquem, gRPC en crea una de buida.
function obtenirAlumnesAmbToken(token) {
    return new Promise((resolve, reject) => {
        const metadata = new grpc.Metadata();
        if (token) metadata.set('authorization', `Bearer ${token}`);
        alumnesClient.ObtenirAlumnes({}, metadata, (err, resposta) => {
            if (err) return reject(err);
            resolve(resposta.alumnes);
        });
    });
}

async function main() {
    console.log('1. Login amb credencials correctes');
    const token = await login('Sergi', '1234');
    console.log('  token rebut:', token.substring(0, 25) + '...');

    console.log('\n2. Petició protegida AMB token vàlid');
    const alumnes = await obtenirAlumnesAmbToken(token);
    console.log('  alumnes:', alumnes);

    console.log('\n3. Petició protegida SENSE token (ha de fallar)');
    try {
        await obtenirAlumnesAmbToken(undefined);
    } catch (err) {
        console.log(`  error esperat -> codi: ${err.code}, missatge: ${err.details}`);
    }

    console.log('\n4. Login amb credencials incorrectes (ha de fallar)');
    try {
        await login('Sergi', 'password-incorrecta');
    } catch (err) {
        console.log(`  error esperat -> codi: ${err.code}, missatge: ${err.details}`);
    }
}

main();
