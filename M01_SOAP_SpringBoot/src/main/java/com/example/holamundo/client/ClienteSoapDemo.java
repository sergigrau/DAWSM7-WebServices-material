package com.example.holamundo.client;

import org.springframework.ws.soap.client.SoapFaultClientException;

/**
 * Programa d'exemple que crida al servei SOAP.
 * Inicia primer SoapApplication i després executa aquest main.
 *
 * @author sergi.grau@fje.edu
 * @version 1.0 - 2026-11-28
 */
public class ClienteSoapDemo {

    public static void main(String[] args) {
        HolaMundoClient client = new HolaMundoClient("http://localhost:8080/ws");

        System.out.println("hola(\"Mundo\")  -> " + client.hola("Mundo"));
        System.out.println("sumar(2, 3)    -> " + client.sumar(2, 3));

        try {
            client.hola("   ");
        } catch (SoapFaultClientException e) {
            System.out.println("hola(\"   \")    -> SOAP Fault: " + e.getFaultStringOrReason());
        }
    }
}
