package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.client.ClientInfo;
import org.app.springapp.dto.dietitian.DietitianResponse;
import org.app.springapp.dto.dietitian.DietitianUserResponse;
import org.app.springapp.model.User;
import org.app.springapp.service.DieteticService;
import org.app.springapp.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dietetic")
@RequiredArgsConstructor
public class DieteticController {
    private final DieteticService dieteticService;
    private final UserService userService;

    @GetMapping("/clients")
    public ResponseEntity<List<DietitianUserResponse>> getClients(@RequestParam String dietitianId) {
        List<DietitianUserResponse> clients = dieteticService.getClientsByDietitianId(dietitianId);
        return ResponseEntity.status(HttpStatus.OK).body(clients);
    }

    @GetMapping("/users")
    public List<User> getAllPersons() {
        return userService.getAllUsers();
    }

    @PostMapping("/deleteall")
    public ResponseEntity<String> deleteAll() {
        userService.deleteAllPersons();
        return ResponseEntity.status(HttpStatus.OK).body("All persons deleted successfully");
    }

    @PostMapping("/addclient")
    public ResponseEntity<DietitianResponse> addClient(@RequestParam String dieteticId, @RequestParam String clientEmail){
        System.out.println("Endpoint hitted");
        return  ResponseEntity.status(HttpStatus.OK).body(dieteticService.addClient(dieteticId,clientEmail));
    }

    @GetMapping("/clientinfo")
    public ResponseEntity<User> getClientInfo(@RequestParam String dietitianId, @RequestParam String clientId){
        System.out.println("clientinfo for " + clientId);
        return ResponseEntity.status(HttpStatus.OK).body(dieteticService.getClientInfo(dietitianId,clientId));
    }

    @DeleteMapping("/delete")
    public ResponseEntity<List<DietitianUserResponse>> deleteClient(@RequestParam String dietitianId, @RequestParam String clientId){
        System.out.println("Endpont hitted");
        return ResponseEntity.status(HttpStatus.OK).body(dieteticService.deleteClientById(dietitianId,clientId));
    }

}
