package com.gradelens.repository;
import java.util.Optional;

import com.gradelens.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
    Optional<User> findByEmailIgnoreCase(String email);
}
