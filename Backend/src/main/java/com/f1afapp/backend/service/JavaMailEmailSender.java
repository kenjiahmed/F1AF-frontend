package com.f1afapp.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Value;

/**
 * JavaMail-based EmailSender. Created only when a JavaMailSender bean exists
 * and no other EmailSender is present (e.g. no SendGrid configured).
 */
@Component
@ConditionalOnBean(JavaMailSender.class)
@ConditionalOnMissingBean(EmailSender.class)
public class JavaMailEmailSender implements EmailSender {

    private static final Logger log = LoggerFactory.getLogger(JavaMailEmailSender.class);

    private final JavaMailSender mailSender;
    private final String fromAddress;

    public JavaMailEmailSender(JavaMailSender mailSender,
                               @Value("${app.mail.from:noreply@f1af.app}") String fromAddress) {
        this.mailSender = mailSender;
        this.fromAddress = fromAddress;
    }

    @Override
    public void send(String to, String subject, String body) throws Exception {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromAddress);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
        } catch (Exception ex) {
            log.error("JavaMail send failed", ex);
            throw ex;
        }
    }
}
