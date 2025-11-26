package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.exception.user.UserNotFoundException;
import org.app.springapp.model.Child;
import org.app.springapp.model.User;
import org.app.springapp.repository.ChildRepository;
import org.app.springapp.repository.UserRepository;
import org.app.springapp.security.JwtTokenProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ChildRepository childRepository;

    public Optional<User> getUserById(String id) {
        return userRepository.findById(id);
    }

    public User getUser(String id) {
        Optional<User> user = userRepository.findById(id);

        if (user.isEmpty()) {
            throw new UserNotFoundException("User with this id not exists");
        }
        return user.get();
    }

    public List<User> getParentsByChildrenIds(List<String> childrenIds) {
        if (childrenIds == null || childrenIds.isEmpty()) {
            return Collections.emptyList();
        }

        List<Child> children = childRepository.findAllById(childrenIds);

        Set<String> parentIds = children.stream()
                .map(Child::getParentId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        return userRepository.findAllById(parentIds);
    }

    @Bean
    public UserDetailsService userDetailsService() {
        return username -> userRepository.findByEmail(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + username));
    }

    public List<User> getUsersByFirstName(String firstName) {
        return userRepository.findByFirstName(firstName);
    }

    public List<User> getUsersByLastName(String lastName) {
        return userRepository.findByLastName(lastName);
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UserNotFoundException("User with email " + email + " was not found."));
    }

    public long countRecords() {
        return userRepository.count();
    }

    public User updateUser(User user) {
        Optional<User> existingUser = userRepository.findById(user.getId());
        if(existingUser.isEmpty()){
            throw new UserNotFoundException("User not found");
        }
        return userRepository.save(user);
    }


    public User saveUser(User user) {
        return userRepository.save(user);
    }

    public void deleteUser(String id) {
        Optional<User> user = userRepository.findById(id);
        if (user.isPresent()) {
            userRepository.deleteById(id);
        } else {
            throw new UserNotFoundException("User with id " + id + " does not exist");
        }
    }


}



    

