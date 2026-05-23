package com.javabite.javabite_backend.controller;

import com.javabite.javabite_backend.service.EmailService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/test")
public class TestEmailController {

    private static final Logger log = LoggerFactory.getLogger(TestEmailController.class);

    private final EmailService emailService;

    public TestEmailController(EmailService emailService) {
        this.emailService = emailService;
    }

    @GetMapping("/email/config")
    public ResponseEntity<?> testEmailConfig() {
        log.info("Testing email configuration...");

        Map<String, Object> response = new HashMap<>();

        try {
            emailService.testEmailConfiguration();
            response.put("status", "success");
            response.put("message", "Email configuration test completed");

        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Email test failed: " + e.getMessage());
            response.put("error", e.toString());
        }

        return ResponseEntity.ok(response);
    }

    @PostMapping("/email/send")
    public ResponseEntity<?> sendTestEmail(@RequestBody Map<String, String> request) {
        String email = request.get("email");

        if (email == null || email.isEmpty()) {
            email = "kanishka.it27@gmail.com"; // Your email for testing
        }

        Random random = new Random();
        String otp = String.format("%06d", random.nextInt(999999));

        log.info("=".repeat(50));
        log.info("📧 SENDING TEST EMAIL");
        log.info("To: {}", email);
        log.info("OTP: {}", otp);
        log.info("=".repeat(50));

        Map<String, Object> response = new HashMap<>();

        try {
            emailService.sendSimpleOtpEmail(email, otp);

            response.put("status", "success");
            response.put("message", "Test email sent successfully");
            response.put("email", email);
            response.put("otp", otp);
            response.put("note", "Check your inbox (and spam folder)");

        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Failed to send test email");
            response.put("error", e.getMessage());
            response.put("otp", otp); // Still return OTP for testing
            response.put("note", "Use this OTP for testing in your app");
        }

        return ResponseEntity.ok(response);
    }
}