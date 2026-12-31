# MGRPC02 - gRPC complet (CRUD) - Gestió d'alumnes

Amplia [MGRPC01_basic](../MGRPC01_basic/README.md) afegint totes les
operacions d'escriptura (crear, modificar, esborrar), igual que fan
[MREST02_complet.js](../MREST02_complet.js) en REST o
[MGraphQL09_modular](../MGraphQL09_modular/README.md) en GraphQL (que té les
mutacions `afegirAlumne`, `modificarAlumne` i `esborrarAlumne`).

Totes les operacions continuen sent **RPC unary** (una petició, una
resposta). Els tipus de RPC amb streaming es treballen a
[MGRPC03_streaming](../MGRPC03_streaming/README.md).

## 📁 Estructura del projecte

```
MGRPC02_complet/
├── alumnes.proto   # Servei amb 5 operacions: Obtenir(es), Afegir, Modificar, Esborrar
├── server.js       # Implementació del CRUD en memòria
├── client.js       # Client que encadena totes les operacions
├── package.json
└── README.md
```

## 📜 Operacions definides a `alumnes.proto`

| Operació          | Petició                   | Resposta      | Equivalent REST       | Equivalent GraphQL              |
|-------------------|----------------------------|---------------|------------------------|----------------------------------|
| `ObtenirAlumnes`  | `Buit`                     | `ListaAlumnes`| `GET /api/alumnes`     | `query { obtenirAlumnes {...} }` |
| `ObtenirAlumne`   | `CodiAlumne`                | `Alumne`      | `GET /api/alumnes/:codi`| `query { obtenirAlumne(codi) }` |
| `AfegirAlumne`    | `NouAlumne`                 | `Alumne`      | `POST /api/alumnes`    | `mutation { afegirAlumne(...) }`|
| `ModificarAlumne` | `ModificarAlumneRequest`    | `Alumne`      | `PUT /api/alumnes/:codi`| `mutation { modificarAlumne(...) }` |
| `EsborrarAlumne`  | `CodiAlumne`                | `Confirmacio` | `DELETE /api/alumnes/:codi`| `mutation { esborrarAlumne(codi) }` |

Fixeu-vos en una diferència important de disseny respecte a REST: a REST,
`POST /api/alumnes` normalment rep un únic `body` JSON genèric (`{ "nom": "..." }`)
que cal validar manualment. A gRPC, cada operació té el **seu propi missatge
d'entrada fortament tipat** (`NouAlumne`, `ModificarAlumneRequest`...), definit
al `.proto`: el compilador/loader ja garanteix que `nom` és una cadena de text
abans que arribi al nostre codi.

## 🚀 Instal·lació i ús

```bash
cd MGRPC02_complet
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

El client encadena, en ordre, una consulta inicial, una creació, una
modificació, un esborrat i una consulta final, mostrant per consola com
evoluciona la llista d'alumnes. També prova d'afegir un alumne sense nom per
veure com es retorna un error `INVALID_ARGUMENT`.

## ⚠️ Gestió d'errors: com es compara amb REST i GraphQL

Cada tecnologia representa els errors de manera diferent:

| Situació | REST | GraphQL | gRPC (`grpc.status`) |
|---|---|---|---|
| Tot correcte | `200 OK` | `{ "data": {...} }` | `OK` (0) |
| Recurs no trobat | `404 Not Found` | `{ "errors": [...] }` dins la resposta | `NOT_FOUND` (5) |
| Dades invàlides | `400 Bad Request` | `{ "errors": [...] }` | `INVALID_ARGUMENT` (3) |
| Error intern | `500 Internal Server Error` | `{ "errors": [...] }` | `INTERNAL` (13) |

A REST, l'`status` viatja a la capçalera HTTP (fora del `body`). A GraphQL,
sorprenentment, la resposta HTTP sol ser sempre `200 OK` encara que hi hagi
errors: cal mirar dins del JSON si hi ha el camp `errors`. A gRPC, l'error
forma part del **mateix mecanisme de resposta** que les dades: el `callback`
rep `(error, resposta)` i només un dels dos té contingut.

## 🔑 Idees clau d'aquest exercici

- Cada operació d'escriptura rep el seu propi missatge d'entrada: a gRPC no
  hi ha un `body` genèric com a REST, cada missatge és fortament tipat pel
  `.proto`.
- Els errors de validació (`INVALID_ARGUMENT`) i de dades inexistents
  (`NOT_FOUND`) es comuniquen amb `grpc.status`, no amb codis HTTP.
- En aquest exemple `EsborrarAlumne` **no** llança un error quan l'alumne no
  existeix: retorna `{ exit: false, missatge: "..." }`. És una decisió de
  disseny vàlida (com fer-ho amb un codi d'error o amb un camp booleà) que cal
  triar segons el cas d'ús, i mantenir-la consistent a tot el servei.

## 📚 Exercici proposat

Afegeix validació perquè `ModificarAlumne` també retorni `INVALID_ARGUMENT`
quan el nou nom estigui buit, i prova-ho des del `client.js`.
