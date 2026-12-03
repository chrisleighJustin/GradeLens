package com.gradelens.repository;

import com.gradelens.entity.User;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);
    Optional<User> findByEmailIgnoreCase(String email);
    List<User> findByRoleRoleNameIgnoreCaseOrderByLastNameAscFirstNameAsc(String roleName);
}