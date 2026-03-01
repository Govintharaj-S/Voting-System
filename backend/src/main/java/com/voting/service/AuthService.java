package com.voting.service;

import com.voting.dto.*;
import com.voting.entity.Role;
import com.voting.entity.User;
import com.voting.exception.BadRequestException;
import com.voting.repository.UserRepository;
import com.voting.security.JwtUtil;
import com.voting.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;
    private final OtpService otpService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }
        if (userRepository.existsByMobile(request.getMobile())) {
            throw new BadRequestException("Mobile number already registered");
        }
        String token = emailService.generateVerificationToken();
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .mobile(request.getMobile())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .emailVerified(false)
                .mobileVerified(false)
                .approved(false)
                .emailVerificationToken(token)
                .build();
        user = userRepository.save(user);
        emailService.sendVerificationEmail(user.getEmail(), user.getName(), token);
        String jwt = jwtUtil.generateToken(user);
        return buildAuthResponse(user, jwt);
    }

    public AuthResponse login(LoginRequest request) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        SecurityContextHolder.getContext().setAuthentication(auth);
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("User not found"));
        if (!user.getApproved()) {
            throw new BadRequestException("Account pending admin approval");
        }
        String jwt = jwtUtil.generateToken(user);
        return buildAuthResponse(user, jwt);
    }

    @Transactional
    public AuthResponse verifyEmail(VerifyEmailRequest request) {
        User user = userRepository.findByEmailVerificationToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid or expired verification token"));
        user.setEmailVerified(true);
        user.setEmailVerificationToken(null);
        userRepository.save(user);
        String jwt = jwtUtil.generateToken(user);
        return buildAuthResponse(user, jwt);
    }

    @Transactional
    public AuthResponse verifyOtp(VerifyOtpRequest request) {
        User user = userRepository.findByMobile(request.getMobile())
                .orElseThrow(() -> new BadRequestException("Mobile number not registered"));
        if (!otpService.verifyOtp(request.getMobile(), request.getOtp())) {
            throw new BadRequestException("Invalid or expired OTP");
        }
        user.setMobileVerified(true);
        user.setOtpCode(null);
        user.setOtpExpiresAt(null);
        userRepository.save(user);
        String jwt = jwtUtil.generateToken(user);
        return buildAuthResponse(user, jwt);
    }

    public void requestOtp(String mobile) {
        User user = userRepository.findByMobile(mobile)
                .orElseThrow(() -> new BadRequestException("Mobile number not registered"));
        String otp = otpService.generateAndStoreOtp(mobile);
        emailService.sendOtpEmail(user.getEmail(), otp);
    }

    private AuthResponse buildAuthResponse(User user, String jwt) {
        return AuthResponse.builder()
                .token(jwt)
                .id(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().name())
                .emailVerified(user.getEmailVerified())
                .mobileVerified(user.getMobileVerified())
                .approved(user.getApproved())
                .build();
    }
}
