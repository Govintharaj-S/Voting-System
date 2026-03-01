package com.voting.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Value("${app.email.verification-base-url:http://localhost:5173/verify-email}")
    private String verificationBaseUrl;

    public String generateVerificationToken() {
        return UUID.randomUUID().toString().replace("-", "");
    }

    public void sendVerificationEmail(String toEmail, String userName, String token) {
        String link = verificationBaseUrl + "?token=" + token;
        String subject = "Verify your email - Online Voting System";
        String body = String.format(
                "Hello %s,\n\nPlease verify your email by clicking the link below:\n\n%s\n\nThis link expires in 24 hours.\n\nRegards,\nVoting System",
                userName, link);
        sendEmail(toEmail, subject, body);
    }

    public void sendOtpEmail(String toEmail, String otp) {
        String subject = "Your OTP - Online Voting System";
        String body = String.format("Your OTP for mobile verification is: %s\n\nValid for 10 minutes.", otp);
        sendEmail(toEmail, subject, body);
    }

    private void sendEmail(String to, String subject, String text) {
        try {
            if (fromEmail == null || fromEmail.isBlank()) {
                log.warn("Mail not configured. Would send to {}: {}", to, subject);
                return;
            }
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(text);
            mailSender.send(message);
            log.debug("Email sent to {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to {}: {}", to, e.getMessage());
            throw new RuntimeException("Failed to send email");
        }
    }
}
