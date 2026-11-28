package com.example.holamundo.client;

import com.example.holamundo.ws.HolaRequest;
import com.example.holamundo.ws.HolaResponse;
import com.example.holamundo.ws.SumarRequest;
import com.example.holamundo.ws.SumarResponse;
import org.springframework.oxm.jaxb.Jaxb2Marshaller;
import org.springframework.ws.client.core.WebServiceTemplate;

/**
 * Client SOAP. Utilitza les mateixes classes JAXB generades a partir de l'XSD
 * que el servidor, i WebServiceTemplate s'encarrega de crear l'embolcall SOAP,
 * enviar-lo per HTTP i convertir la resposta en objectes Java.
 *
 * Si el servidor retorna un SOAP Fault, WebServiceTemplate llança
 * {@link org.springframework.ws.soap.client.SoapFaultClientException}.
 *
 * @author sergi.grau@fje.edu
 * @version 1.0 - 2026-11-28
 */
public class HolaMundoClient {

    private final WebServiceTemplate template;

    public HolaMundoClient(String uri) {
        // El marshaller converteix objectes Java <-> XML mitjançant les classes JAXB
        Jaxb2Marshaller marshaller = new Jaxb2Marshaller();
        marshaller.setContextPath("com.example.holamundo.ws");
        try {
            marshaller.afterPropertiesSet();
        } catch (Exception e) {
            throw new IllegalStateException("No se pudo crear el marshaller JAXB", e);
        }

        this.template = new WebServiceTemplate(marshaller);
        this.template.setDefaultUri(uri);
    }

    public String hola(String nombre) {
        HolaRequest request = new HolaRequest();
        request.setNombre(nombre);
        HolaResponse response = (HolaResponse) template.marshalSendAndReceive(request);
        return response.getSaludo();
    }

    public int sumar(int a, int b) {
        SumarRequest request = new SumarRequest();
        request.setA(a);
        request.setB(b);
        SumarResponse response = (SumarResponse) template.marshalSendAndReceive(request);
        return response.getResultado();
    }
}
