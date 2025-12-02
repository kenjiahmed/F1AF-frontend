package com.f1afapp.backend.service;

public interface EmailSender {
    /**
     * Send an email synchronously. Throw an exception on failure so retry can occur.
     */
    void send(String to, String subject, String body) throws Exception;
}

