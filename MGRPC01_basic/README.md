# MGRPC01 - gRPC bàsic (RPC unary) - Consulta d'alumnes

Primer contacte amb **gRPC**: un servidor i un client que es comuniquen
mitjançant crides a procediment remot (Remote Procedure Call) en lloc de
peticions HTTP amb verbs (GET, POST...) com a REST, o d'un únic endpoint amb
consultes com a GraphQL.

## 🤔 Què és gRPC i en què es diferencia de REST/GraphQL?

gRPC és un framework de comunicació creat per Google (2015) que es fa servir
molt en comunicació **entre serveis** (microserveis), on el rendiment i la
tipificació estricta importen més que la llegibilitat humana de les peticions.

Totes tres tecnologies permeten a un client demanar dades a un servidor, però
ho fan de manera molt diferent:

| | REST | GraphQL | gRPC |
|---|---|---|---|
| **Transport** | HTTP/1.1 | HTTP/1.1 (normalment) | **HTTP/2** |
| **Format de les dades** | JSON (text) | JSON (text) | **Protocol Buffers (binari)** |
| **Contracte** | Implícit (documentació, OpenAPI...) | Esquema SDL (`type Query {...}`) | Fitxer `.proto` (obligatori, tipat) |
| **Com es demana** | Un endpoint per recurs (`/api/alumnes/:codi`) | Un únic endpoint `/graphql`, el client tria els camps | Es "crida" un mètode com si fos una funció local |
| **Streaming nadiu** | No (cal polling, SSE...) | Subscripcions (sobre WebSocket) | Sí, 4 modes (vegeu [MGRPC03_streaming](../MGRPC03_streaming/README.md)) |

Per exemple, demanar tots els alumnes es fa així a cada tecnologia (totes tres
existeixen en aquest repositori):

**REST** ([MREST01_basic.js](../MREST01_basic.js)):
```js
app.get('/api/alumnes', (req, res) => res.send(alumnes));
```
```bash
curl http://localhost:3000/api/alumnes
```

**GraphQL** ([MGraphQL09_modular](../MGraphQL09_modular/README.md)):
```graphql
{ obtenirAlumnes { codi nom } }
```

**gRPC** (aquest exercici):
```proto
rpc ObtenirAlumnes (Buit) returns (ListaAlumnes);
```
```js
client.ObtenirAlumnes({}, (err, resposta) => console.log(resposta.alumnes));
```

La diferència clau: a REST i GraphQL el client fa una petició HTTP normal (es
pot provar amb `curl` o el navegador). A gRPC, el client genera un **stub**:
un objecte amb mètodes (`client.ObtenirAlumnes(...)`) que criden el servidor
per sota, com si fossin funcions locals — per això en diu "crida a
procediment remot".

gRPC es basa en dues peces clau:

1. **Protocol Buffers (protobuf)**: un llenguatge per definir, en un fitxer
   `.proto`, quins serveis (funcions) ofereix el servidor i quina forma tenen
   les dades (missatges) que s'envien i es reben. És l'equivalent al fitxer
   `.proto` d'aquest exercici al que és l'esquema SDL (`buildSchema`) per a
   GraphQL, però amb una diferència important: els missatges es **serialitzen
   en binari**, no en JSON, cosa que els fa molt més petits i ràpids de
   processar, a costa de no ser llegibles a ull nu.
2. **HTTP/2** com a transport: permet multiplexar moltes peticions sobre una
   mateixa connexió TCP i, el que és més important per a aquest mòdul, permet
   mantenir **fluxos de dades oberts** en una direcció o en totes dues (vegeu
   [MGRPC03_streaming](../MGRPC03_streaming/README.md)).

En aquest exemple **no cal instal·lar el compilador `protoc`**: fem servir el
paquet `@grpc/proto-loader`, que llegeix el fitxer `.proto` en temps
d'execució (en producció sovint es genera codi amb `protoc` en temps de
compilació, però per aprendre el concepte això no és necessari).

## 📁 Estructura del projecte

```
MGRPC01_basic/
├── alumnes.proto   # Definició del servei i dels missatges (el "contracte")
├── server.js       # Implementació del servei (el "backend")
├── client.js       # Client que crida el servei
├── package.json    # Dependències del projecte
└── README.md       # Aquest fitxer
```

## 📜 El fitxer `alumnes.proto`

```proto
service AlumnesService {
  rpc ObtenirAlumnes (Buit) returns (ListaAlumnes);
  rpc ObtenirAlumne (CodiAlumne) returns (Alumne);
}

message CodiAlumne {
  int32 codi = 1;
}
```

Coses a destacar:

- Cada `rpc` és una operació que es pot cridar remotament. Aquí totes dues són
  **unary**: el client envia **una** petició i rep **una** resposta, igual que
  una crida a una funció normal. Els altres tipus de RPC (streaming) es
  treballen a [MGRPC03_streaming](../MGRPC03_streaming/README.md).
- El número després del `=` a cada camp (`int32 codi = 1;`) és
  l'**identificador de camp**, no un valor per defecte: protobuf l'utilitza
  per codificar el missatge en binari de manera compacta. Un cop un servei
  està en producció, aquests números no s'haurien de canviar ni reutilitzar.
- `message Buit {}` és un missatge sense camps: gRPC sempre necessita enviar
  algun missatge, encara que no porti dades (al contrari que un `GET` de
  REST, que no porta "body").

## 🚀 Instal·lació i ús

```bash
cd MGRPC01_basic
npm install
```

Cal dues terminals: una pel servidor i una pel client.

**Terminal 1 - servidor:**
```bash
npm start
```

**Terminal 2 - client:**
```bash
npm run client
```

El client mostrarà per consola la llista completa d'alumnes, l'alumne amb codi
`2`, i un error `NOT_FOUND` controlat en demanar un codi que no existeix.

## 🔑 Idees clau d'aquest exercici

- El fitxer `.proto` és el **contracte** entre client i servidor: si un mètode
  no hi és definit, no es pot cridar (i si el servidor no l'implementa, gRPC
  respon amb l'error `UNIMPLEMENTED`).
- Les funcions del servidor reben `(call, callback)`: `call.request` té les
  dades d'entrada ja desserialitzades i `callback(error, resposta)` envia la
  sortida. És el mateix paper que `(req, res)` a Express o el valor de retorn
  d'un resolver a GraphQL, però sense cap concepte d'HTTP pel mig (no hi ha
  `req.params`, capçaleres, etc. — l'equivalent gRPC d'això són les
  *metadata*, que es veuen a [MGRPC04_auth](../MGRPC04_auth/README.md)).
- Els errors no es representen amb codis HTTP (404, 500...) sinó amb
  `grpc.status` (per exemple `NOT_FOUND`, valor `5`), que és l'equivalent gRPC.

## 📚 Exercici proposat

Afegeix un nou mètode `ObtenirAlumnesPerNom (Text) returns (ListaAlumnes)` que
retorni els alumnes el nom dels quals contingui un text donat (cerca sense
distingir majúscules/minúscules). Recorda:
1. Declarar el missatge `Text { string valor = 1; }` i el mètode al `.proto`.
2. Implementar la funció al `server.js`.
3. Provar-la des del `client.js`.
