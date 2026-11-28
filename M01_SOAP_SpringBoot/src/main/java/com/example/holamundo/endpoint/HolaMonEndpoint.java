package com.example.holamundo.endpoint;

import com.example.holamundo.exception.NombreVacioException;
import com.example.holamundo.ws.HolaRequest;
import com.example.holamundo.ws.HolaResponse;
import org.springframework.ws.server.endpoint.annotation.Endpoint;
import org.springframework.ws.server.endpoint.annotation.PayloadRoot;
import org.springframework.ws.server.endpoint.annotation.RequestPayload;
import org.springframework.ws.server.endpoint.annotation.ResponsePayload;

/**
 * Endpoint que gestiona les peticions de salutació.
 *
 * @author sergi.grau@fje.edu
 * @version 1.0 - 2026-11-28
 */
@Endpoint
public class HolaMonEndpoint {

    private static final String NAMESPACE_URI = "http://example.com/holamundo";

    @PayloadRoot(namespace = NAMESPACE_URI, localPart = "HolaRequest")
    @ResponsePayload
    public HolaResponse hola(@RequestPayload HolaRequest request) {
        String nombre = request.getNombre();
        if (nombre == null || nombre.isBlank()) {
            // Es transforma en un SOAP Fault (vegeu NombreVacioException)
            throw new NombreVacioException();
        }
        HolaResponse response = new HolaResponse();
        response.setSaludo("¡Hola, " + nombre.strip() + "!");
        return response;
    }
}
