package com.f1afapp.backend.config;

import io.swagger.v3.oas.models.ExternalDocumentation;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.OpenAPI;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("F1AF Backend API")
                        .version("v1")
                        .description("API documentation for the F1AF backend")
                        .contact(new Contact().name("Dev Team").email("dev@example.com"))
                )
                .externalDocs(new ExternalDocumentation()
                        .description("Project docs")
                        .url("https://example.com/docs")
                );
    }
}

