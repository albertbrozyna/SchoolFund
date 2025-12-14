package org.app.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.app.springapp.entity.*;
import java.util.Optional;

public interface ParentRepository extends JpaRepository<Parent, String> {
    Optional<Parent> findByEmail(String email);
}