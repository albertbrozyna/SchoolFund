package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.common.enums.UserRole;
import org.app.springapp.dto.ChangePasswordRequest;
import org.app.springapp.exception.InvalidPasswordException;
import org.app.springapp.exception.UserNotAuthorizedException;
import org.app.springapp.exception.user.BlockUserException;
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
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ChildRepository childRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public void changePassword(String userId, ChangePasswordRequest request) {
        User user = getUser(userId);

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new InvalidPasswordException("Invalid current password");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    public void validateAdminRole(String adminId) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new UserNotAuthorizedException("Admin user not found"));

        if (admin.getRole() != UserRole.ADMIN) {
            throw new UserNotAuthorizedException("Access denied: User is not an Administrator");
        }
    }

    @Transactional
    public void blockUser(String userId) {
        User user = getUser(userId);
        if (user.getRole() == UserRole.ADMIN) throw new BlockUserException("Cannot block an admin");

        user.setBlocked(true);
        userRepository.save(user);
    }

    @Transactional
    public void unblockUser(String userId) {
        User user = getUser(userId);
        user.setBlocked(false);
        userRepository.save(user);
    }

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



    

