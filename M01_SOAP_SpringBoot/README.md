# Hola Món SOAP amb Spring Boot

Servei web SOAP amb **Spring Boot 4 + Spring Web Services**, amb l'enfocament *contract-first*:
primer es defineix el contracte en un XSD i, a partir d'aquest, es generen les classes Java.

Operacions:
- **Hola**: rep un `nombre` i retorna `¡Hola, <nombre>!`. Si el nom és buit, retorna un **SOAP Fault**.
- **Sumar**: rep `a` i `b` i retorna `resultado`.

## Obrir a IntelliJ IDEA
1. `File > Open…` i selecciona el fitxer `pom.xml` → **Open as Project**.
2. Espera que Maven descarregui les dependències.
3. Executa `compile` una vegada (panell *Maven* → `Lifecycle` → `compile`) per generar les
   classes JAXB (`HolaRequest`, `SumarRequest`…) a `target/generated-sources/jaxb`.
   Si canvies l'XSD, torna a executar `compile`.
4. Executa `SoapApplication` (botó ▶ al costat del `main`).

## Provar el servei

### Client HTTP d'IntelliJ
Obre `peticiones/peticiones.http` i prem ▶ al costat de cada petició.

### Client Java (WebServiceTemplate)
Amb el servidor en marxa, executa `client/ClienteSoapDemo`. Mostra:
```
hola("Mundo")  -> ¡Hola, Mundo!
sumar(2, 3)    -> 5
hola("   ")    -> SOAP Fault: El nombre no puede estar vacío
```

### curl (des de la carpeta del projecte)
```bash
curl -H "Content-Type: text/xml;charset=UTF-8" -d @peticiones/hola.xml http://localhost:8080/ws
curl -H "Content-Type: text/xml;charset=UTF-8" -d @peticiones/sumar.xml http://localhost:8080/ws
curl -H "Content-Type: text/xml;charset=UTF-8" -d @peticiones/hola-error.xml http://localhost:8080/ws
```

### SoapUI
1. `File > New SOAP Project`.
2. A *Initial WSDL* posa `http://localhost:8080/ws/holamundo.wsdl` i prem OK.
3. SoapUI crea una petició d'exemple per a `Hola` i una altra per a `Sumar`: omple els `?` i prem ▶.

### Postman
1. `Import` → enganxa la URL `http://localhost:8080/ws/holamundo.wsdl` (Postman converteix el WSDL en una col·lecció).
2. O bé manualment: petició `POST http://localhost:8080/ws`, capçalera
   `Content-Type: text/xml; charset=UTF-8`, i a *Body → raw* enganxa el contingut de `peticiones/hola.xml`.

## Estructura
| Fitxer | Què fa |
|---|---|
| `src/main/resources/xsd/holamundo.xsd` | Contracte: missatges `Hola*` i `Sumar*` |
| `config/WebServiceConfig.java` | Publica el WSDL a partir de l'XSD |
| `endpoint/HolaMonEndpoint.java` | Atén `HolaRequest` |
| `endpoint/CalculadoraEndpoint.java` | Atén `SumarRequest` |
| `exception/NombreVacioException.java` | Excepció que es converteix en SOAP Fault (`@SoapFault`) |
| `client/HolaMundoClient.java` | Client SOAP amb `WebServiceTemplate` |
| `client/ClienteSoapDemo.java` | `main` d'exemple que fa servir el client |
| `HolaMundoEndpointTest.java` | Tests del servidor amb `MockWebServiceClient` |
| `HolaMundoClientTest.java` | Test d'extrem a extrem: servidor real + client |
| `peticiones/` | Peticions SOAP per a IntelliJ, curl, SoapUI i Postman |

Des del terminal: `./mvnw spring-boot:run` (arrencar) i `./mvnw test` (tests). Cal Java 21 o superior.
