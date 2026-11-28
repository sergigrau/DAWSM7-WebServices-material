package com.example.holamundo;

import com.example.holamundo.client.HolaMundoClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.ws.soap.client.SoapFaultClientException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Prova d'extrem a extrem: inicia el servidor real en un port aleatori
 * i l'invoca amb el client SOAP per HTTP.
 *
 * @author sergi.grau@fje.edu
 * @version 1.0 - 2026-11-28
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class HolaMundoClientTest {

    @LocalServerPort
    private int port;

    private HolaMundoClient client;

    @BeforeEach
    void setUp() {
        client = new HolaMundoClient("http://localhost:" + port + "/ws");
    }

    @Test
    void saluda() {
        assertThat(client.hola("Ana")).isEqualTo("¡Hola, Ana!");
    }

    @Test
    void suma() {
        assertThat(client.sumar(2, 3)).isEqualTo(5);
    }

    @Test
    void nombreVacioDevuelveSoapFault() {
        assertThatThrownBy(() -> client.hola(" "))
                .isInstanceOf(SoapFaultClientException.class)
                .hasMessage("El nombre no puede estar vacío");
    }
}
