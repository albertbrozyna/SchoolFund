package org.app.springapp.repository;

import org.app.springapp.model.Child;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ChildRepository  extends MongoRepository<Child, String> {
}
