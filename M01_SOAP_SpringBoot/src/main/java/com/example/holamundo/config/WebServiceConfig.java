package com.example.holamundo.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.ws.wsdl.wsdl11.DefaultWsdl11Definition;
import org.springframework.xml.xsd.SimpleXsdSchema;
import org.springframework.xml.xsd.XsdSchema;

// No s'utilitza @EnableWs: Spring Boot ja configura Spring-WS i registra el
// MessageDispatcherServlet a /ws (afegir @EnableWs desactivaria aquesta configuració automàtica).
/**
 * Configuració del servei web SOAP.
 *
 * @author sergi.grau@fje.edu
 * @version 1.0 - 2026-11-28
 */
@Configuration
public class WebServiceConfig {

    /**
     * Publica el WSDL a http://localhost:8080/ws/holamundo.wsdl
     * (el nom del bean, "holamundo", és el nom del fitxer WSDL).
     */
    @Bean(name = "holamundo")
    public DefaultWsdl11Definition holaMundoWsdl(XsdSchema holaMundoSchema) {
        DefaultWsdl11Definition wsdl = new DefaultWsdl11Definition();
        wsdl.setPortTypeName("HolaMundoPort");
        wsdl.setLocationUri("/ws");
        wsdl.setTargetNamespace("http://example.com/holamundo");
        wsdl.setSchema(holaMundoSchema);
        return wsdl;
    }

    @Bean
    public XsdSchema holaMundoSchema() {
        return new SimpleXsdSchema(new ClassPathResource("xsd/holamundo.xsd"));
    }
}
