# M10 - Subscripcions GraphQL

Exemple de subscripció GraphQL amb notificacions en temps real. Les consultes i
mutacions es fan per HTTP; la subscripció es manté oberta amb WebSocket.

## Instal·lació i execució

```bash
cd MGraphQL10_subscripcions
npm install
npm start
```

En un segon terminal, inicia el client que escolta els alumnes nous:

```bash
npm run client
```

En un tercer terminal, afegeix un alumne. El client rebrà l'esdeveniment sense
haver de tornar a consultar la llista:

```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"mutation { afegirAlumne(nom:\"PERE\") { codi nom } }"}'
```

També pots consultar la llista per HTTP:

```bash
curl -X POST http://localhost:4000/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"{ obtenirAlumnes { codi nom } }"}'
```

## Exercici proposat

Implementa una subscripció `alumneModificat` que avisi els clients quan es
modifiqui el nom d'un alumne:

1. Afegeix la mutació `modificarAlumne(codi: ID!, nom: String!): Alumne!`.
2. Declara `alumneModificat: Alumne!` al tipus `Subscription`.
3. Publica l'alumne modificat des de la mutació i mostra'l en un client de
   subscripció.

La base de dades d'aquest exemple és un array en memòria; les dades es perden en
reiniciar el servidor.
