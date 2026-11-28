package com.example.holamundo.endpoint;

import com.example.holamundo.ws.SumarRequest;
import com.example.holamundo.ws.SumarResponse;
import org.springframework.ws.server.endpoint.annotation.Endpoint;
import org.springframework.ws.server.endpoint.annotation.PayloadRoot;
import org.springframework.ws.server.endpoint.annotation.RequestPayload;
import org.springframework.ws.server.endpoint.annotation.ResponsePayload;

/**
 * Segona operació del servei. Spring-WS decideix quin mètode gestiona cada
 * missatge consultant l'element arrel del Body (aquí, SumarRequest).
 *
 * @author sergi.grau@fje.edu
 * @version 1.0 - 2026-11-28
 */
@Endpoint
public class CalculadoraEndpoint {

    private static final String NAMESPACE_URI = "http://example.com/holamundo";

    @PayloadRoot(namespace = NAMESPACE_URI, localPart = "SumarRequest")
    @ResponsePayload
    public SumarResponse sumar(@RequestPayload SumarRequest request) {
        SumarResponse response = new SumarResponse();
        response.setResultado(request.getA() + request.getB());
        return response;
    }
}
