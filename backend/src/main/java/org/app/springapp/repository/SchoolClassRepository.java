package org.app.springapp.repository;

import org.app.springapp.model.SchoolClass;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SchoolClassRepository extends MongoRepository<SchoolClass, String> {


}
