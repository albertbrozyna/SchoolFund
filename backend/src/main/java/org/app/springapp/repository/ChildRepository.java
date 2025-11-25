package org.app.springapp.repository;

import org.app.springapp.model.Child;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ChildRepository  extends MongoRepository<Child, String> {
    List<Child> findAllByParentId(String parentId);
    List<Child> findAllByClassId(String classId);
}
