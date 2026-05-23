package com.javabite.javabite_backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Value("${spring.mail.username}")
    private String fromEmail;

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    @PostConstruct
    public void init() {
        log.info("📧 Email Service Initialized");
        log.info("📧 Using email: {}", fromEmail);
        log.info("📧 Mail Sender available: {}", mailSender != null ? "YES" : "NO");
    }

    // This method is called by the controller
    @Async
    public void testEmailConfiguration() {
        log.info("🚀 Starting email configuration test...");
        log.info("📧 From: {}", fromEmail);

        try {
            // Test with a simple email
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(fromEmail); // Send to yourself
            message.setSubject("JavaBite Email Test - " + java.time.LocalTime.now());
            message.setText("This is a test email from JavaBite application.");

            log.info("📤 Sending test email...");
            mailSender.send(message);
            log.info("✅ Test email sent successfully!");
            log.info("✅ Check your inbox: {}", fromEmail);

        } catch (Exception e) {
            log.error("❌ Email test FAILED!");
            log.error("❌ Error: {}", e.getMessage());

            // Detailed troubleshooting
            analyzeEmailError(e);

            // For development, don't throw exception - just log
            // throw new RuntimeException("Email test failed: " + e.getMessage(), e);
        }
    }

    private void analyzeEmailError(Exception e) {
        String errorMsg = e.getMessage().toLowerCase();

        if (errorMsg.contains("535") || errorMsg.contains("authentication")) {
            log.error("🔐 AUTHENTICATION ERROR DETECTED");
            log.error("🔐 Possible causes:");
            log.error("   1. Wrong app password");
            log.error("   2. 2-Step Verification not enabled");
            log.error("   3. App password not generated for 'Mail'");
            log.error("🔐 Solution:");
            log.error("   - Go to: https://myaccount.google.com/apppasswords");
            log.error("   - Generate new app password for 'Mail'");
            log.error("   - Use 16-character password WITHOUT spaces");
        }
        else if (errorMsg.contains("could not connect") || errorMsg.contains("connection")) {
            log.error("🌐 CONNECTION ERROR DETECTED");
            log.error("🌐 Check network/firewall on port 587");
        }
        else if (errorMsg.contains("timeout")) {
            log.error("⏰ TIMEOUT ERROR");
            log.error("⏰ Increase timeout in application.properties");
        }
        else {
            log.error("⚠️ UNKNOWN ERROR - Full stack trace:");
            e.printStackTrace();
        }
    }

    @Async
    public void sendSimpleOtpEmail(String toEmail, String otp) {
        log.info("📧 Preparing OTP email for: {}", toEmail);
        log.info("🔢 OTP Code: {}", otp);

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("JavaBite - Password Reset OTP");

            String emailText = String.format("""
                Your JavaBite OTP is: %s
                
                This OTP is valid for 15 minutes.
                
                If you didn't request this, please ignore this email.
                """, otp);

            message.setText(emailText);

            log.info("📤 Sending OTP email...");
            mailSender.send(message);
            log.info("✅ OTP email sent to: {}", toEmail);

            // Log OTP for development (in case email fails)
            log.info("📝 DEV: OTP for {} is {}", toEmail, otp);

        } catch (Exception e) {
            log.error("❌ Failed to send OTP email to {}", toEmail);
            log.error("❌ Error: {}", e.getMessage());
            analyzeEmailError(e);

            // Log OTP anyway for development
            log.info("📝 DEV MODE: Use this OTP for {}: {}", toEmail, otp);
        }
    }
}