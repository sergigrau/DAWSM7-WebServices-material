/**
 * Client gRPC que prova, un per un, els 4 tipus de RPC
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

const client = new alumnesProto.AlumnesStreamService(
    'localhost:50053',
    grpc.credentials.createInsecure()
);

// Embolcallem cada tipus de RPC en una Promise només per poder fer servir
// `await` i que els exemples surtin per consola en ordre, un darrere l'altre.

function provaUnary() {
    return new Promise((resolve) => {
        client.ObtenirAlumne({ codi: 2 }, (err, alumne) => {
            console.log('  resposta única:', alumne);
            resolve();
        });
    });
}

function provaServerStreaming() {
    return new Promise((resolve) => {
        // Una petició (`{}`) -> `call` ara és un flux de LECTURA (Readable):
        // el servidor ens anirà emetent un esdeveniment `'data'` per cada
        // missatge que enviï, fins que arribi `'end'`.
        const call = client.ObtenirAlumnesStream({});
        call.on('data', (alumne) => console.log('  rebut del flux:', alumne));
        call.on('end', () => { console.log('  flux finalitzat'); resolve(); });
    });
}

function provaClientStreaming() {
    return new Promise((resolve) => {
        // Aquí NO enviem cap argument a la petició: li passem el callback
        // directament, perquè és el client qui envia diversos missatges.
        // `call` ara és un flux d'ESCRIPTURA (Writable): hi escrivim amb
        // `call.write(...)` i avisem que hem acabat amb `call.end()`.
        const call = client.AfegirAlumnesStream((err, resum) => {
            console.log('  resum rebut del servidor:', resum);
            resolve();
        });
        const nousAlumnes = [{ nom: 'MARTA' }, { nom: 'LLUC' }, { nom: 'NURIA' }];
        // Els `setTimeout` només simulen que les dades no arriben totes de
        // cop (per exemple, lectures d'un sensor o d'un fitxer gran a trossos)
        nousAlumnes.forEach((alumne, i) => {
            setTimeout(() => call.write(alumne), i * 200);
        });
        setTimeout(() => call.end(), nousAlumnes.length * 200 + 100);
    });
}

function provaBidirectional() {
    return new Promise((resolve) => {
        // `call` sense arguments: és un canal de lectura i escriptura alhora
        // (Duplex). Podem escriure-hi (`call.write`) i llegir-ne (`on('data')`)
        // en qualsevol ordre, sense esperar que l'altra banda acabi primer.
        const call = client.ChatAlumnes();
        call.on('data', (missatge) => console.log(`  <- [${missatge.autor}] ${missatge.text}`));
        call.on('end', () => { console.log('  xat finalitzat'); resolve(); });

        const missatges = ['Hola!', 'Com anem?', 'Adéu!'];
        missatges.forEach((text, i) => {
            setTimeout(() => call.write({ autor: 'Client', text }), i * 300);
        });
        // En acabar d'escriure tots els missatges, tanquem la nostra banda
        // d'escriptura; el servidor farà el mateix amb la seva quan rebi `'end'`.
        setTimeout(() => call.end(), missatges.length * 300 + 100);
    });
}

async function main() {
    console.log('1. UNARY (una petició -> una resposta)');
    await provaUnary();

    console.log('\n2. SERVER STREAMING (una petició -> múltiples respostes)');
    await provaServerStreaming();

    console.log('\n3. CLIENT STREAMING (múltiples peticions -> una resposta)');
    await provaClientStreaming();

    console.log('\n4. BIDIRECTIONAL STREAMING (múltiples peticions i respostes alhora)');
    await provaBidirectional();
}

main();
