package com.example.holamundo.exception;

import org.springframework.ws.soap.server.endpoint.annotation.FaultCode;
import org.springframework.ws.soap.server.endpoint.annotation.SoapFault;

/**
 * Quan un endpoint llança aquesta excepció, Spring-WS la converteix en un
 * SOAP Fault de tipus «Client» (l'error és responsabilitat de qui fa la crida).
 *
 * @author sergi.grau@fje.edu
 * @version 1.0 - 2026-11-28
 */
@SoapFault(faultCode = FaultCode.CLIENT)
public class NombreVacioException extends RuntimeException {

    public NombreVacioException() {
        super("El nombre no puede estar vacío");
    }
}
