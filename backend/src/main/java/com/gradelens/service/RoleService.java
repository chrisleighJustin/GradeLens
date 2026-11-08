package com.gradelens.service;

import com.gradelens.dto.RoleRequest;
import com.gradelens.dto.RoleResponse;
import com.gradelens.entity.Role;
import com.gradelens.repository.RoleRepository;
import java.util.List;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RoleService {

    private static final Set<String> BUILT_IN = Set.of("STUDENT", "TEACHER", "ADMIN");

    private final RoleRepository roleRepository;

    public RoleService(RoleRepository roleRepository) {
        this.roleRepository = roleRepository;
    }

    @Transactional
    public RoleResponse create(RoleRequest request) {
        String name = normalize(request.roleName());
        if (roleRepository.existsByRoleNameIgnoreCase(name)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Role already exists");
        }
        return toResponse(roleRepository.save(new Role(name)));
    }

    @Transactional(readOnly = true)
    public List<RoleResponse> findAll() {
        return roleRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public RoleResponse findById(Long id) {
        return toResponse(getRole(id));
    }

    @Transactional
    public RoleResponse update(Long id, RoleRequest request) {
        Role role = getRole(id);
        if (BUILT_IN.contains(role.getRoleName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Built-in roles cannot be changed");
        }
        String name = normalize(request.roleName());
        if (roleRepository.existsByRoleNameIgnoreCaseAndIdNot(name, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Role already exists");
        }
        role.setRoleName(name);
        return toResponse(role);
    }

    @Transactional
    public void delete(Long id) {
        Role role = getRole(id);
        if (BUILT_IN.contains(role.getRoleName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Built-in roles cannot be changed");
        }
        roleRepository.delete(role);
        roleRepository.flush(); // a role still used by users fails here with a 409
    }

    private Role getRole(Long id) {
        return roleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Role not found"));
    }

    private String normalize(String name) {
        return name.trim().toUpperCase();
    }

    private RoleResponse toResponse(Role role) {
        return new RoleResponse(role.getId(), role.getRoleName());
    }
}