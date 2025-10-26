package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.client.ClientInfo;
import org.app.springapp.dto.dietitian.DietitianResponse;
import org.app.springapp.dto.dietitian.DietitianUserResponse;
import org.app.springapp.exception.NotDieteticClientException;
import org.app.springapp.exception.UserIsNotClient;
import org.app.springapp.exception.UserIsNotDietetic;
import org.app.springapp.exception.UserNotExistsException;
import org.app.springapp.exception.dietitian.ClientAssignmentException;
import org.app.springapp.model.Role;
import org.app.springapp.model.User;

import org.app.springapp.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class DieteticService {

    private final UserRepository userRepository;
    private final UserService userService;


    // Method to check if dietetic has client
    public boolean hasClient(String dieteticId, String clientId) {
        User dietetic = userService.getUser(dieteticId);
        User client = userService.getUser(clientId);

        // Check if these are correct roles
        if (dietetic.getRole() != Role.DIETETIC) {
            throw new UserIsNotDietetic("User with this id is not dietetic");
        }

        if (client.getRole() != Role.CLIENT) {
            throw new UserIsNotClient("User with this id is not client");
        }

        List<String> clientIds = dietetic.getClientIds();

        for (String id : clientIds) {
            if (Objects.equals(id, clientId)) {
                return true;
            }
        }
        return false;
    }

    // Get dietitian clients
    public List<DietitianUserResponse> getClientsByDietitianId(String dietitianId) {
        User dietitian = userService.getUser(dietitianId);

        // If do not exist or list is empty return empty list
        if (dietitian == null || dietitian.getClientIds().isEmpty()) {
            return List.of();
        }

        List<DietitianUserResponse> clientList = new ArrayList<>();

        // Transfer user to DTO
        for (String c : dietitian.getClientIds()) {
            Optional<User> client = userService.getUserById(c);

            if (client.isPresent()) {
                // Calculate date of birth
                int age = Period.between(client.get().getDateOfBirth(), LocalDate.now()).getYears();

                clientList.add(new DietitianUserResponse(
                        client.get().getId(),
                        client.get().getFirstName(),
                        client.get().getLastName(),
                        age,
                        client.get().getHeight(),
                        client.get().getWeight()
                ));
            }
        }

        return clientList;
    }

    // Add new clients to dietitian
    public DietitianResponse addClient(String dieteticID, String clientEmail) {
        Optional<User> dietetic = userRepository.findById(dieteticID);

        // Check dietetic id
        if (dietetic.isEmpty()) {
            throw new UserNotExistsException("Dietetic don't exists");
        }

        Optional<User> client = userRepository.findByEmail(clientEmail);

        // Check if client exists
        if (client.isEmpty()) {
            throw new UserNotExistsException("Client with this email don't exist.");
        }

        // Check if dietetic and client are not the same
        if (dietetic.get().getEmail().equals(client.get().getEmail())) {
            throw new ClientAssignmentException("Dietetic cannot add himself.");
        }

        // Check if client is not a dietetic

        if (client.get().getRole().equals(Role.DIETETIC)) {
            throw new ClientAssignmentException("Dietetic cannot add another dietetic to clients.");
        }

        User dieteticUser = dietetic.get();
        List<String> clientIds = dieteticUser.getClientIds();

        // Prevent adding the same client multiple times
        if (clientIds.contains(client.get().getId())) {
            throw new ClientAssignmentException("Client already added.");
        }

        // Add client and save the updated dietetic
        clientIds.add(client.get().getId());
        dieteticUser.setClientIds(clientIds);
        userRepository.save(dieteticUser);

        return new DietitianResponse("Client added successfully");
    }

    // Method to get client info by id
    public User getClientInfo(String dieteticId, String clientId) {

        //Check if dietetic exists
        User dietetic = userService.getUser(dieteticId);

        // Check if users exists
        User client = userService.getUser(clientId);

        // Check if dietetic has this client
        boolean dieteticHasClient = hasClient(dieteticId, clientId);

        if (!dieteticHasClient) {
            throw new NotDieteticClientException("This client is not assigned as dietetic client");
        }

        return client;
    }

    // Delete client
    public List<DietitianUserResponse> deleteClientById(String dietitianId, String clientId) {
        //Check if dietetic exists
        User dietetic = userService.getUser(dietitianId);

        // Check if users exists
        User client = userService.getUser(clientId);

        // Check if dietetic has this client
        boolean dieteticHasClient = hasClient(dietitianId, clientId);

        if (!dieteticHasClient) {
            throw new NotDieteticClientException("This client is not assigned as dietetic client");
        }

        // Delete client
        List<String> clients = dietetic.getClientIds();
        clients.removeIf(id -> id.equals(clientId));
        dietetic.setClientIds(clients);
        userService.updateUser(dietetic);

        System.out.println(clients);

        return getClientsByDietitianId(dietitianId);
    }



}
