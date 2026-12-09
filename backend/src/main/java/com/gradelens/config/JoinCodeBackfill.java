package com.gradelens.config;

import com.gradelens.entity.SchoolClass;
import com.gradelens.repository.SchoolClassRepository;
import com.gradelens.service.JoinCodeGenerator;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class JoinCodeBackfill implements CommandLineRunner {

    private final SchoolClassRepository schoolClassRepository;
    private final JoinCodeGenerator joinCodeGenerator;

    public JoinCodeBackfill(SchoolClassRepository schoolClassRepository,
                            JoinCodeGenerator joinCodeGenerator) {
        this.schoolClassRepository = schoolClassRepository;
        this.joinCodeGenerator = joinCodeGenerator;
    }

    @Override
    @Transactional
    public void run(String... args) {
        for (SchoolClass sc : schoolClassRepository.findByJoinCodeIsNull()) {
            sc.setJoinCode(joinCodeGenerator.generateUnique());
            schoolClassRepository.save(sc);
        }
    }
}