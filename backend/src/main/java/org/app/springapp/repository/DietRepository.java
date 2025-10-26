package org.app.springapp.repository;

import org.app.springapp.model.Diet;
import org.app.springapp.model.Product;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface DietRepository extends MongoRepository<Diet,String> {


    @Override
    List<Diet> findAll(Sort sort);

    List<Diet> findByPrivateDietFalse();
    List<Diet>findByDietitianId(String dietitianId);
    List<Diet> findByPrivateDietFalseAndDietitianIdNot(String excludedId);

    List<Diet> findByNameContainingIgnoreCase(String name);
}
