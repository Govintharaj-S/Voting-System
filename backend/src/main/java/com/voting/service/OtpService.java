package com.voting.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OtpService {

    private static final SecureRandom RANDOM = new SecureRandom();

    @Value("${app.otp.expiration-minutes:10}")
    private int expirationMinutes;

    @Value("${app.otp.length:6}")
    private int otpLength;

    private final ConcurrentHashMap<String, OtpEntry> otpStore = new ConcurrentHashMap<>();

    public String generateAndStoreOtp(String mobile) {
        String otp = generateOtp();
        Instant expiresAt = Instant.now().plusSeconds(expirationMinutes * 60L);
        otpStore.put(mobile, new OtpEntry(otp, expiresAt));
        return otp;
    }

    public boolean verifyOtp(String mobile, String otp) {
        OtpEntry entry = otpStore.get(mobile);
        if (entry == null) return false;
        if (Instant.now().isAfter(entry.expiresAt)) {
            otpStore.remove(mobile);
            return false;
        }
        boolean valid = entry.otp.equals(otp);
        if (valid) otpStore.remove(mobile);
        return valid;
    }

    private String generateOtp() {
        StringBuilder sb = new StringBuilder(otpLength);
        for (int i = 0; i < otpLength; i++) {
            sb.append(RANDOM.nextInt(10));
        }
        return sb.toString();
    }

    private record OtpEntry(String otp, Instant expiresAt) {}
}
