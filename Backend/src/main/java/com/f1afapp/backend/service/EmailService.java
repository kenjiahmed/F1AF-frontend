package com.f1afapp.backend.service;

import com.f1afapp.backend.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.concurrent.Executor;

import org.springframework.retry.support.RetryTemplate;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    // Optional EmailSender (SendGrid or JavaMail fallback). If none is present the value will be null.
    @Autowired(required = false)
    private EmailSender emailSender;

    private final String serverPort;
    private final Executor executor;
    private final RetryTemplate retryTemplate;

    public EmailService(@Value("${server.port:8080}") String serverPort,
                        Executor taskExecutor,
                        RetryTemplate retryTemplate) {
        this.serverPort = serverPort;
        this.executor = taskExecutor;
        this.retryTemplate = retryTemplate;
    }

    public void sendPasswordResetEmail(User user, String token) {
        String resetUrl = String.format("http://localhost:%s/reset-password?token=%s", serverPort, token);
        String subject = "Password reset request - F1AF";
        String body = "Hello " + user.getUsername() + ",\n\n" +
                "We received a request to reset your password. Use the token below or visit the link to complete the reset:\n\n" +
                token + "\n\n" +
                "Or open the link:\n" + resetUrl + "\n\n" +
                "If you didn't request this, you can ignore this email. This token expires in 1 hour.\n\n" +
                "Thanks,\nF1AF Team";

        if (emailSender == null) {
            // No sender configured; log token and link for local testing and return
            log.info("No EmailSender configured - password reset token for user {}: {}", user.getEmail(), token);
            log.info("Password reset link: {}", resetUrl);
            return;
        }

        // Send asynchronously so HTTP thread is not blocked
        executor.execute(() -> {
            try {
                // Use RetryTemplate to retry transient failures
                retryTemplate.execute(context -> {
                    emailSender.send(user.getEmail(), subject, body);
                    return null;
                });
                log.info("Password reset email sent to {}", user.getEmail());
            } catch (Exception ex) {
                // If retries exhausted or other failure, log token and link for local testing
                log.warn("Failed to send password reset email after retries; falling back to logging token. Cause: {}", ex.getMessage());
                log.info("Password reset token for user {}: {}", user.getEmail(), token);
                log.info("Password reset link: {}", resetUrl);
            }
        });
    }
}
