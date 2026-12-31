# MGRPC03 - Els 4 tipus de RPC de gRPC (streaming)

Aquest és el tret diferencial més important de gRPC enfront de REST i GraphQL
clàssic: a més de les crides "petició/resposta" normals, permet **fluxos de
dades** en una direcció o en totes dues alhora, sobre una mateixa connexió
HTTP/2. Aquest exemple mostra els 4 tipus possibles amb el mateix domini
d'alumnes dels exercicis anteriors.

## 🤔 Per què gRPC pot fer streaming i REST/GraphQL no (tan fàcilment)?

- **REST** funciona sobre HTTP/1.1: cada petició obre (o reutilitza) una
  connexió, el servidor respon **una vegada** i es tanca. Per simular dades en
  temps real cal recórrer a tècniques externes: *polling* (preguntar cada X
  segons), *Server-Sent Events* o WebSockets — res d'això forma part de REST
  en si mateix.
- **GraphQL** afegeix les *subscripcions* per cobrir aquest cas (vegeu
  [MGraphQL10_subscripcions](../MGraphQL10_subscripcions/README.md)), però per
  sota necessiten obrir una connexió **WebSocket** a part del canal HTTP normal
  de queries/mutations: és una peça afegida, no el transport natiu de GraphQL.
- **gRPC** funciona sobre **HTTP/2**, que permet mantenir oberta una mateixa
  connexió i enviar-hi múltiples missatges en qualsevol moment i en qualsevol
  direcció (és la mateixa capacitat de multiplexat que fa servir un navegador
  per descarregar molts recursos d'una pàgina en paral·lel). Per això els 4
  tipus de RPC (incloent els 3 amb streaming) formen part del disseny natiu
  de gRPC, sense necessitat de cap peça addicional.

## 🤔 Els 4 tipus de RPC

| Tipus                      | Petició del client | Resposta del servidor | Analogia                                   |
|-----------------------------|:---:|:---:|---------------------------------------------|
| 1. Unary                    | 1   | 1   | Una crida de funció normal                   |
| 2. Server streaming         | 1   | N   | Descarregar un fitxer a trossos              |
| 3. Client streaming         | N   | 1   | Pujar un fitxer a trossos                    |
| 4. Bidirectional streaming  | N   | N   | Un xat, o les subscripcions GraphQL per WebSocket |

```
Unary:                  Server streaming:        Client streaming:        Bidirectional:
  client ──req──▶ server   client ──req──▶ server   client ──req1──▶ server  client ◀─▶ server
  client ◀─resp── server   client ◀─data1── server   client ──req2──▶ server   (flux obert en
                           client ◀─data2── server   client ──req3──▶ server    totes dues direccions
                           client ◀─data3── server   client ◀─resp─── server    a la vegada)
```

## 📜 Definició a `alumnes.proto`

La paraula clau `stream` indica quin costat (petició, resposta, o totes dues)
envia múltiples missatges:

```proto
rpc ObtenirAlumne (CodiAlumne) returns (Alumne);                 // unary
rpc ObtenirAlumnesStream (Buit) returns (stream Alumne);         // server streaming
rpc AfegirAlumnesStream (stream NouAlumne) returns (ResumAfegits); // client streaming
rpc ChatAlumnes (stream MissatgeChat) returns (stream MissatgeChat); // bidirectional
```

## 🔀 Com canvia el codi de JavaScript segons el tipus

La presència o absència de `callback` i la manera de llegir/escriure dades
depèn de qui envia múltiples missatges:

| | Rep `callback`? | `call` es llegeix amb | `call` s'escriu amb |
|---|:---:|---|---|
| **Unary** | Sí | `call.request` (directe) | — (es respon amb `callback`) |
| **Server streaming** | No | `call.request` (directe) | `call.write(...)` + `call.end()` |
| **Client streaming** | Sí | `call.on('data', ...)` + `call.on('end', ...)` | — (es respon amb `callback`) |
| **Bidirectional** | No | `call.on('data', ...)` + `call.on('end', ...)` | `call.write(...)` + `call.end()` |

En altres paraules: **si el client envia un flux** (client streaming o
bidirectional), el servidor ha de llegir-lo amb esdeveniments (`on('data')`,
`on('end')`) en lloc de `call.request`. **Si el servidor respon amb un
flux** (server streaming o bidirectional), ja no fa servir `callback`: escriu
directament amb `call.write(...)` i tanca amb `call.end()`.

## 🚀 Instal·lació i ús

```bash
cd MGRPC03_streaming
npm install
```

**Terminal 1 - servidor:**
```bash
npm start
```

**Terminal 2 - client:**
```bash
npm run client
```

El client executa, en ordre i amb un títol per consola, els 4 exemples:

1. **Unary** - demana l'alumne amb codi `2` i rep una única resposta.
2. **Server streaming** - fa una sola petició i rep els 3 alumnes un a un,
   amb una petita pausa entre cadascun (el servidor simula dades que arriben
   a poc a poc, com faria un sensor que envia lectures contínues).
3. **Client streaming** - envia 3 alumnes nous un a un i, només quan acaba
   d'enviar (`call.end()`), rep un únic resum amb el total afegit (com pujar
   un fitxer gran a trossos i rebre una confirmació final).
4. **Bidirectional streaming** - obre un canal de xat: envia 3 missatges i,
   per cadascun, el servidor respon immediatament amb un eco pel mateix canal,
   sense esperar que el client acabi d'enviar.

## 🔑 Idees clau d'aquest exercici

- `call` és un `EventEmitter` de Node.js quan es llegeix com a flux: per això
  fem servir `call.on('data', ...)` i `call.on('end', ...)`, igual que amb un
  `stream` de lectura de fitxers en Node.js.
- Oblidar-se de cridar `call.end()` al costat que escriu deixa l'altra banda
  esperant indefinidament (el programa no acabarà mai): és l'error més
  habitual en implementar streaming per primer cop.
- Aquest model és molt més eficient que fer "polling" repetit (anar
  preguntant cada X segons) quan es necessiten dades en temps real, perquè
  només hi ha una connexió oberta i les dades arriben tan aviat com existeixen.

## 📚 Exercici proposat

Transforma `ChatAlumnes` perquè, en lloc de fer un simple eco, cada vegada
que el client enviï un nom existent a `alumnes`, el servidor respongui amb les
dades completes de l'alumne (codi i nom), i si no existeix respongui amb un
missatge `"Alumne no trobat: <nom>"`.
