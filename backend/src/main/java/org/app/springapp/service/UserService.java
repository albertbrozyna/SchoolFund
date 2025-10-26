package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.user.UserLoginRequest;
import org.app.springapp.dto.user.UserLoginResponse;
import org.app.springapp.dto.user.UserRegisterRequest;
import org.app.springapp.dto.user.UserRegisterResponse;
import org.app.springapp.exception.PersonAlreadyExistsException;
import org.app.springapp.exception.UserNotExistsException;
import org.app.springapp.exception.UserNotFoundException;
import org.app.springapp.model.Role;
import org.app.springapp.model.User;
import org.app.springapp.repository.UserRepository;
import org.app.springapp.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationProvider authenticationProvider;
    private final PasswordEncoder passwordEncoder;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserDietician(String id){
        return userRepository.findByClientIdsContaining(id);
    }

    public Optional<User> getUserById(String id) {
        return userRepository.findById(id);
    }

    // Method to get user by id
    public User getUser(String  id){
        User user = userRepository.findPersonById(id);

        if(user == null){
            throw new UserNotExistsException("User with this id not exists");
        }
        return user;
    }

    public List<User> getUsersByFirstName(String firstName) {
        return userRepository.findByFirstName(firstName);
    }

    public List<User> getUsersByLastName(String lastName) {
        return userRepository.findByLastName(lastName);
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public long countRecords() {
        return userRepository.count();
    }

    public User saveUser(User user) {
        Optional<User> existingPerson = getUserByEmail(user.getEmail());

        if (existingPerson.isPresent()) {
            throw new PersonAlreadyExistsException("This email is already registered.");
        }

        return userRepository.save(user);
    }

    public User updateUser(User user) {
        Optional<User> optionalUser = userRepository.findById(user.getId());

        if(optionalUser.isPresent()){
            User newUser = optionalUser.get();
            if (user.getRole() == Role.DIETETIC) newUser.setClientIds(user.getClientIds());
            newUser.setHeight(user.getHeight());
            newUser.setWeight(user.getWeight());
            newUser.setClientReports(user.getClientReports());
            newUser.setAllergies(user.getAllergies());
            System.out.println(user.getAllergies());
            newUser.setAdditionalInfo(user.getAdditionalInfo());
            userRepository.save(newUser);
        }

        return user;
    }

    public void deleteUser(String id) {
        Optional<User> user = userRepository.findById(id);
        if (user.isPresent()) {
            userRepository.deleteById(id);
        } else {
            throw new IllegalArgumentException("Person with id " + id + " does not exist");
        }
    }

    // Method used to log in user
    public UserLoginResponse checkUserCredentials(UserLoginRequest userLoginRequest) {
        Authentication authentication = authenticationProvider.authenticate(
                new UsernamePasswordAuthenticationToken(
                        userLoginRequest.email(),
                        userLoginRequest.password()
                )
        );

        User user = userRepository.findByEmail(userLoginRequest.email())
                .orElseThrow(() -> new UserNotFoundException("User not found"));

        String token = jwtTokenProvider.generateToken(user.getEmail());

        return new UserLoginResponse(
                user.getId(),
                "Login successful",
                token,
                user.getFirstName(),
                user.getEmail(),
                user.getRole()
        );
    }
    
    // Method to register a user
    public UserRegisterResponse registerUser(UserRegisterRequest registerRequest){
        User person = new User(
                registerRequest.firstName(),
                registerRequest.lastName(),
                registerRequest.dateOfBirth(),
                registerRequest.gender(),
                registerRequest.email(),
                registerRequest.role(),
                passwordEncoder.encode(registerRequest.password()) // Saving encrypted password here
        );

        this.saveUser(person);

        UserRegisterResponse response = new UserRegisterResponse(
                person.getFirstName(),
                person.getLastName(),
                person.getEmail(),
                "Person registered successfully!"
        );

        return response;
    }

    public void deleteAllPersons() {
        userRepository.deleteAll();
    }
}
