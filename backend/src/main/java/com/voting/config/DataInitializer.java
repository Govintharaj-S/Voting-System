package com.voting.config;

import com.voting.entity.Election;
import com.voting.entity.ElectionStatus;
import com.voting.entity.Role;
import com.voting.entity.User;
import com.voting.repository.ElectionRepository;
import com.voting.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final ElectionRepository electionRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.init-admin.enabled:true}")
    private boolean initAdminEnabled;

    @Value("${app.init-admin.email:admin@voting.com}")
    private String adminEmail;

    @Value("${app.init-admin.password:Admin@123}")
    private String adminPassword;

    @Override
    public void run(ApplicationArguments args) {
        if (!initAdminEnabled) return;
        if (userRepository.findByEmail(adminEmail).isPresent()) return;
        User admin = User.builder()
                .name("System Admin")
                .email(adminEmail)
                .mobile("0000000000")
                .password(passwordEncoder.encode(adminPassword))
                .role(Role.ADMIN)
                .emailVerified(true)
                .mobileVerified(true)
                .approved(true)
                .build();
        userRepository.save(admin);
        if (electionRepository.count() == 0) {
            electionRepository.save(Election.builder()
                    .title("Sample Election")
                    .status(ElectionStatus.DRAFT)
                    .build());
        }
    }
}
