package com.f1afapp.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.retry.annotation.EnableRetry;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
@EnableRetry
public class F1AfBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(F1AfBackendApplication.class, args);
	}

}
