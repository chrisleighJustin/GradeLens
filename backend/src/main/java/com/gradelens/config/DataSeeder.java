package com.gradelens.config;

import com.gradelens.entity.AccountStatus;
import com.gradelens.entity.Role;
import com.gradelens.entity.User;
import com.gradelens.repository.RoleRepository;
import com.gradelens.repository.UserRepository;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminEmail;
    private final String adminPassword;

    public DataSeeder(RoleRepository roleRepository,
                      UserRepository userRepository,
                      PasswordEncoder passwordEncoder,
                      @Value("${app.admin.email}") String adminEmail,
                      @Value("${app.admin.password}") String adminPassword) {
        this.roleRepository = roleRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    public void run(String... args) {
        for (String name : List.of("STUDENT", "TEACHER", "ADMIN")) {
            if (!roleRepository.existsByRoleNameIgnoreCase(name)) {
                roleRepository.save(new Role(name));
            }
        }

        if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            User admin = new User();
            admin.setFirstName("System");
            admin.setLastName("Admin");
            admin.setEmail(adminEmail.trim().toLowerCase());
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setRole(roleRepository.findByRoleNameIgnoreCase("ADMIN").orElseThrow());
            admin.setAccountStatus(AccountStatus.ACTIVE);
            userRepository.save(admin);
        }
    }
}