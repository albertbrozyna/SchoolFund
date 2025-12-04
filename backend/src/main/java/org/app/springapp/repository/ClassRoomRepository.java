package org.app.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.app.springapp.entity.*;
import java.util.List;

public interface ClassRoomRepository extends JpaRepository<ClassRoom, String> {
    List<ClassRoom> findByTreasurerId(String treasurerId);
    List<ClassRoom> findByIsBlockedFalse();
}
