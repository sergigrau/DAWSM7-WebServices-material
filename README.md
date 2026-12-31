# DAW2SM7-WebServices-material
Web Services Workshop. DAW2 Jesuïtes El Clot

## Requisits

Node.js 26 i Express 5.

L'exemple SOAP ([`M01_SOAP_SpringBoot`](M01_SOAP_SpringBoot)) és un projecte Java amb Spring Boot 4 i necessita el JDK 21 o superior.

## Wiki del projecte

Consulta la [wiki de Web Services](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki) per trobar la documentació dels mòduls i els exemples:

- [REST bàsica](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M01-REST-Basica)
- [REST completa](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M02-REST-Completa)
- [REST múltiple](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M03-REST-Multiple)
- [JWT](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M04-REST-JWT)
- [Introducció a GraphQL](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M01-GraphQL-Introduccio)
- [Tipus bàsics de GraphQL](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M03-GraphQL-Tipus-Basics)
- [Arguments de GraphQL](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M04-GraphQL-Arguments)
- [Tipus complexos de GraphQL](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M05-GraphQL-Tipus-Complexos)
- [Mutacions GraphQL](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M06-GraphQL-Mutacions)
- [Context de petició GraphQL](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M07-GraphQL-Context-Peticio)
- [Tipus avançats de GraphQL](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M08-GraphQL-Tipus-Avancats)
- [GraphQL complet](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M09-GraphQL-Complet)
- [GraphQL modular](https://github.com/sergigrau/DAWSM7-WebServices-material/wiki/M09-GraphQL-Modular)
- [Subscripcions GraphQL](./MGraphQL10_subscripcions/README.md)

## Exercicis gRPC

Quatre exercicis progressius sobre gRPC, utilitzant el mateix domini
d'alumnes que els exemples de REST i GraphQL. Cadascun és un projecte
independent amb el seu propi `package.json` (`cd <carpeta> && npm install`):

- [gRPC bàsic (RPC unary)](./MGRPC01_basic/README.md) - primer contacte amb gRPC i Protocol Buffers
- [gRPC complet (CRUD)](./MGRPC02_complet/README.md) - totes les operacions d'escriptura amb RPC unary
- [gRPC streaming](./MGRPC03_streaming/README.md) - els 4 tipus de RPC: unary, server streaming, client streaming i bidirectional
- [gRPC amb autenticació JWT](./MGRPC04_auth/README.md) - login i protecció de mètodes mitjançant metadata

