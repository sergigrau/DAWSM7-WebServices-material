/**
 * Back-end amb graphql, es pot provar amb POSTMAN o curl
 * @author sergi.grau@fje.edu
 * @version 3.0 21.11.26
 */

const express = require('express');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { createHandler } = require('graphql-http/lib/use/express');
const { buildSchema } = require('graphql');
const { WebSocketServer } = require('ws');
const { useServer } = require('graphql-ws/use/ws');
const { createResolvers } = require('./resolvers');

const schemaString = fs.readFileSync(
    path.join(__dirname, 'schema.graphql'),
    'utf8'
);
const schema = buildSchema(schemaString);
const resolvers = createResolvers();
const app = express();

app.use('/graphql', createHandler({
    schema,
    rootValue: resolvers
}));

const server = http.createServer(app);
const wsServer = new WebSocketServer({ server, path: '/graphql' });

useServer({
    schema,
    roots: {
        query: resolvers,
        mutation: resolvers,
        subscription: resolvers
    }
}, wsServer);

const port = process.env.PORT || 4000;
server.listen(port, () => {
    console.log(`GraphQL disponible a http://localhost:${port}/graphql`);
    console.log(`Subscripcions WebSocket a ws://localhost:${port}/graphql`);
});
