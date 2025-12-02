package com.f1afapp.backend.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;

/**
 * Provide a JavaMailSender only when mail host is configured.
 *
 * Rationale: Creating a default JavaMailSender (with no host) makes the
 * mail sender attempt to connect to localhost:25 which results in connection
 * refused errors being logged during dev when no SMTP server is present.
 *
 * If `spring.mail.host` is set in application.properties, this bean will be
 * registered (unless another JavaMailSender bean exists) and used to send
 * emails. Otherwise no bean is created and services that autowire
 * JavaMailSender with `required=false` will get null and handle it gracefully.
 */
@Configuration
public class MailConfig {

    @Bean
    @ConditionalOnProperty(prefix = "spring.mail", name = "host")
    @ConditionalOnMissingBean(JavaMailSender.class)
    public JavaMailSender javaMailSender() {
        // Return a simple JavaMailSenderImpl; Spring Boot will normally
        // auto-configure this when spring.mail.* properties are set, but we
        // define it here defensively to avoid surprises in some environments.
        return new JavaMailSenderImpl();
    }
}
