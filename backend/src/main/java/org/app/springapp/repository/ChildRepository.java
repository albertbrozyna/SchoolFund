package org.app.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.app.springapp.entity.*;
import java.util.List;

public interface ChildRepository extends JpaRepository<Child, String> {
    List<Child> findByParentId(String parentId);
    List<Child> findByClassIdAndApprovedIsTrue(String classId);
}
