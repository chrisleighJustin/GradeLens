package com.gradelens.repository;
import java.util.Optional;

import com.gradelens.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RoleRepository extends JpaRepository<Role, Long> {
    boolean existsByRoleNameIgnoreCase(String roleName);
    boolean existsByRoleNameIgnoreCaseAndIdNot(String roleName, Long id);
    Optional<Role> findByRoleNameIgnoreCase(String roleName);
}