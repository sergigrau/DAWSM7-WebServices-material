package com.example.holamundo;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.ApplicationContext;
import org.springframework.ws.test.server.MockWebServiceClient;
import org.springframework.xml.transform.StringSource;

import java.util.Map;

import static org.springframework.ws.test.server.RequestCreators.withPayload;
import static org.springframework.ws.test.server.ResponseMatchers.clientOrSenderFault;
import static org.springframework.ws.test.server.ResponseMatchers.noFault;
import static org.springframework.ws.test.server.ResponseMatchers.xpath;

/**
 * Proves d'integració dels endpoints SOAP.
 *
 * @author sergi.grau@fje.edu
 * @version 1.0 - 2026-11-28
 */
@SpringBootTest
class HolaMundoEndpointTest {

    @Autowired
    private ApplicationContext applicationContext;

    private MockWebServiceClient client;

    @BeforeEach
    void setUp() {
        client = MockWebServiceClient.createClient(applicationContext);
    }

    @Test
    void devuelveSaludo() {
        StringSource request = new StringSource("""
                <hm:HolaRequest xmlns:hm="http://example.com/holamundo">
                    <hm:nombre>Mundo</hm:nombre>
                </hm:HolaRequest>
                """);

        client.sendRequest(withPayload(request))
                .andExpect(noFault())
                .andExpect(xpath("//hm:saludo", Map.of("hm", "http://example.com/holamundo"))
                        .evaluatesTo("¡Hola, Mundo!"));
    }

    @Test
    void sumaDosNumeros() {
        StringSource request = new StringSource("""
                <hm:SumarRequest xmlns:hm="http://example.com/holamundo">
                    <hm:a>2</hm:a>
                    <hm:b>3</hm:b>
                </hm:SumarRequest>
                """);

        client.sendRequest(withPayload(request))
                .andExpect(noFault())
                .andExpect(xpath("//hm:resultado", Map.of("hm", "http://example.com/holamundo"))
                        .evaluatesTo(5));
    }

    @Test
    void nombreVacioDevuelveFault() {
        StringSource request = new StringSource("""
                <hm:HolaRequest xmlns:hm="http://example.com/holamundo">
                    <hm:nombre></hm:nombre>
                </hm:HolaRequest>
                """);

        client.sendRequest(withPayload(request))
                .andExpect(clientOrSenderFault("El nombre no puede estar vacío"));
    }
}
