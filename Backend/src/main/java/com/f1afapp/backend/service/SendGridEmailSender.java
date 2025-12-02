package com.f1afapp.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnExpression;
import org.springframework.stereotype.Component;

/**
 * Placeholder for SendGrid integration. The SendGrid SDK/dependency was removed
 * from the project at the user's request. This class exists only to provide a
 * clear runtime error if someone sets `sendgrid.api-key` without adding the
 * SendGrid library back to the POM. For normal setups, do not set that property
 * and the JavaMail sender or logging fallback will be used.
 */
@Component
@ConditionalOnExpression("'${sendgrid.api-key:}' != ''")
public class SendGridEmailSender implements EmailSender {

    private static final Logger log = LoggerFactory.getLogger(SendGridEmailSender.class);

    private final String fromAddress;

    public SendGridEmailSender(@Value("${app.mail.from:noreply@f1af.app}") String fromAddress) {
        this.fromAddress = fromAddress;
        log.warn("SendGridEmailSender instantiated but SendGrid SDK is not on the classpath. Sending will fail unless the SendGrid dependency is added.");
    }

    @Override
    public void send(String to, String subject, String body) throws Exception {
        // Fail fast: instruct the operator to either add the SendGrid dependency
        // back to the project or use SMTP (spring.mail.*) instead.
        String msg = "SendGrid support was removed from the codebase. To send via SendGrid re-add the SendGrid dependency to pom.xml or configure SMTP via spring.mail.*";
        log.error(msg);
        throw new UnsupportedOperationException(msg);
    }
}
