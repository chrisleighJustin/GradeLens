package com.gradelens.service;

import com.gradelens.dto.AuthResponse;
import com.gradelens.dto.ForgotPasswordRequest;
import com.gradelens.dto.ForgotPasswordResponse;
import com.gradelens.dto.LoginRequest;
import com.gradelens.dto.RegisterRequest;
import com.gradelens.dto.ResetPasswordRequest;
import com.gradelens.dto.UserCreateRequest;
import com.gradelens.dto.UserResponse;
import com.gradelens.entity.AccountStatus;
import com.gradelens.entity.PasswordResetToken;
import com.gradelens.entity.Role;
import com.gradelens.entity.User;
import com.gradelens.repository.PasswordResetTokenRepository;
import com.gradelens.repository.RoleRepository;
import com.gradelens.repository.UserRepository;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int RESET_EXPIRY_MINUTES = 15;

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;
    private final long expiryMinutes;

    public AuthService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordResetTokenRepository tokenRepository,
                       UserService userService,
                       PasswordEncoder passwordEncoder,
                       JwtEncoder jwtEncoder,
                       @Value("${app.jwt.expiry-minutes}") long expiryMinutes) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.tokenRepository = tokenRepository;
        this.userService = userService;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
        this.expiryMinutes = expiryMinutes;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        Role role = roleRepository.findByRoleNameIgnoreCase(request.role())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role not found"));
        // reuses the duplicate-email check and password hashing in UserService.create
        return userService.create(new UserCreateRequest(
                request.firstName(), request.lastName(), request.email(),
                request.password(), role.getId(), AccountStatus.ACTIVE));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(this::badCredentials);
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw badCredentials();
        }
        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is inactive");
        }

        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("gradelens")
                .issuedAt(now)
                .expiresAt(now.plus(expiryMinutes, ChronoUnit.MINUTES))
                .subject(String.valueOf(user.getId()))
                .claim("role", user.getRole().getRoleName())
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();

        return new AuthResponse(token, userService.toResponse(user));
    }

    @Transactional
    public ForgotPasswordResponse forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "No account found with that email"));
        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is inactive");
        }

        // Remove any older codes for this user so only the newest code works
        tokenRepository.deleteByUserId(user.getId());

        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUser(user);
        resetToken.setCode(code);
        resetToken.setExpiresAt(LocalDateTime.now().plusMinutes(RESET_EXPIRY_MINUTES));
        tokenRepository.save(resetToken);

        log.info("Password reset code for {}: {} (expires in {} minutes)",
                user.getEmail(), code, RESET_EXPIRY_MINUTES);

        return new ForgotPasswordResponse(
                "Reset code generated.",
                code,
                RESET_EXPIRY_MINUTES);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.email().trim())
                .orElseThrow(this::invalidResetCode);
        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Account is inactive");
        }

        PasswordResetToken resetToken = tokenRepository.findTopByUserIdOrderByCreatedAtDesc(user.getId())
                .orElseThrow(this::invalidResetCode);

        boolean alreadyUsed = resetToken.getUsedAt() != null;
        boolean expired = resetToken.getExpiresAt().isBefore(LocalDateTime.now());
        boolean codeMatches = resetToken.getCode().equals(request.code().trim());

        if (alreadyUsed || expired || !codeMatches) {
            throw invalidResetCode();
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);

        resetToken.setUsedAt(LocalDateTime.now());
        tokenRepository.save(resetToken);
    }

    // same message for unknown email and wrong password, so attackers can't probe which emails exist
    private ResponseStatusException badCredentials() {
        return new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    private ResponseStatusException invalidResetCode() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset code");
    }
}