package org.app.springapp.repository;

import org.app.springapp.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {
    // Find person by id
    User findPersonById(String id);

    // Find persons by first name
    List<User> findByFirstName(String firstName);

    // Find persons by last name
    List<User> findByLastName(String lastName);

    // Find by first name and last name

    // Find person by email
    Optional<User> findByEmail(String email);

    @Query("{ '$or': [ { 'firstName': { '$regex': ?0, '$options': 'i' } }, { 'lastName': { '$regex': ?0, '$options': 'i' } }, { 'email': { '$regex': ?0, '$options': 'i' } } ] }")
    List<User> searchUsers(String query);
}