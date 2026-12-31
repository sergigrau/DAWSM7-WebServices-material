# MGRPC04 - gRPC amb autenticació JWT

Equivalent gRPC de [MREST04_JWT.js](../MREST04_JWT.js) (REST): un servei de
`Login` que emet un token JWT, i un servei de consulta d'alumnes que només
respon si rep un token vàlid.

## 🤔 Com s'autentica en gRPC, comparat amb REST i GraphQL

A **REST**, el token sol viatjar a la capçalera HTTP `Authorization: Bearer ...`,
i cada ruta protegida el comprova (a `MREST04_JWT.js` es fa amb
`jwt.verify(...)` dins de cada handler, o amb un middleware d'Express).

A **GraphQL**, el mecanisme és idèntic per sota (és HTTP!): el token viatja a
la mateixa capçalera `Authorization`, i normalment es llegeix dins la funció
`context` que es passa a `createHandler`, perquè tots els resolvers hi tinguin
accés sense haver de repetir codi (l'exemple
[MGraphQL07-Autenticacio.js](../MGraphQL07-Autenticacio.js) d'aquest repositori
mostra com llegir dades de la petició —la IP— des d'un resolver, amb el mateix
mecanisme que es faria servir per llegir el token).

A **gRPC** no hi ha capçaleres HTTP tal qual, però l'equivalent conceptual
existeix: la **metadata**. És un conjunt de parelles clau-valor que viatgen
juntament amb cada petició, per sota del missatge protobuf:

```js
const metadata = new grpc.Metadata();
metadata.set('authorization', `Bearer ${token}`);
client.ObtenirAlumnes({}, metadata, callback);
```

| | REST | GraphQL | gRPC |
|---|---|---|---|
| On viatja el token | Capçalera `Authorization` | Capçalera `Authorization` (HTTP) | `metadata` |
| On es llegeix al servidor | Dins el handler / middleware | Dins la funció `context` | `call.metadata.get('authorization')` |
| Llibreria per signar/verificar | `jsonwebtoken` | `jsonwebtoken` | `jsonwebtoken` (la mateixa!) |
| Error si falta/és invàlid | `401 Unauthorized` | Error dins `{ "errors": [...] }` | `UNAUTHENTICATED` (16) |

La idea important a retenir: **gRPC no reinventa res de l'autenticació**, només
canvia *on* viatja el token (metadata en lloc de capçalera HTTP) i *com* es
representa un error d'autenticació (`grpc.status.UNAUTHENTICATED` en lloc d'un
codi HTTP). La generació i verificació del JWT és exactament el mateix codi
que ja coneixeu de REST.

### ⚠️ Important: gRPC no té middleware global

A Express, és habitual protegir moltes rutes de cop amb un sol middleware
(`app.use(verificaToken)`). `@grpc/grpc-js` **no** proporciona res equivalent
de fàbrica: cal comprovar l'autenticació **a cada mètode protegit**. En aquest
exemple ho resolem amb una petita funció reutilitzable, `requireAuth(call)`,
que actua com un "interceptor manual":

```js
function requireAuth(call) {
    const valors = call.metadata.get('authorization');
    if (valors.length === 0) throw { code: grpc.status.UNAUTHENTICATED, message: '...' };
    const token = valors[0].replace(/^Bearer\s+/i, '');
    return jwt.verify(token, SECRET); // llença excepció si no és vàlid
}
```

En servidors més grans amb desenes de mètodes, gRPC permet crear **server
interceptors** reals (una mica més avançats de configurar que aquesta funció),
que apliquen aquesta mateixa comprovació automàticament a tots els mètodes
d'un servei sense haver-la de repetir cada cop.

## 📁 Estructura del projecte

```
MGRPC04_auth/
├── alumnes.proto   # AuthService (Login) + AlumnesSegurService (protegit)
├── server.js       # Emissió i validació del JWT
├── client.js       # Login + crida protegida, amb i sense token
├── package.json
└── README.md
```

## 🚀 Instal·lació i ús

```bash
cd MGRPC04_auth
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

El client fa 4 proves seguides:

1. **Login correcte** (`Sergi` / `1234`) → rep un `access_token`.
2. **Consulta protegida AMB token** → rep la llista d'alumnes.
3. **Consulta protegida SENSE token** → error `UNAUTHENTICATED`.
4. **Login amb credencials incorrectes** → error `UNAUTHENTICATED`.

## 🔑 Idees clau d'aquest exercici

- Les `metadata` són l'equivalent gRPC de les capçaleres HTTP: s'hi puja
  qualsevol informació que no forma part del missatge protobuf (tokens,
  idiomes, identificadors de traça...). Les claus s'escriuen sempre en
  minúscules (`authorization`, no `Authorization`).
- El codi d'estat `UNAUTHENTICATED` (16) és l'equivalent gRPC d'un `401`:
  s'utilitza quan no sabem qui és l'usuari (falta el token o no és vàlid).
  Si en canvi sabéssim qui és però no tingués permisos (per exemple, un
  alumne intentant fer una acció d'administrador), l'equivalent seria
  `PERMISSION_DENIED` (7), semblant a un `403` de REST.
- `Login` i `ObtenirAlumnes` són dos `service` diferents dins del mateix
  `.proto`, però tots dos es poden exposar des del mateix `grpc.Server` (el
  mateix port). Això permet separar clarament "operacions públiques" de
  "operacions protegides" sense necessitat de servidors diferents.

## 📚 Exercici proposat

Afegeix un segon mètode protegit `ObtenirMeuUsuari (Buit) returns (Usuari)`
que retorni les dades de l'usuari autenticat (extretes del payload del token
amb `requireAuth`), sense necessitat de tornar-les a demanar al client.
