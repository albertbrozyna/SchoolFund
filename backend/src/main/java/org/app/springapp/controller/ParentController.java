package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.DepositRequestDTO;
import org.app.springapp.dto.WithdrawRequestDTO;
import org.app.springapp.entity.Parent;
import org.app.springapp.service.ParentService;
import org.app.springapp.dto.ParentUpdateRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/parent")
@RequiredArgsConstructor
public class ParentController {
    private final ParentService parentService;

    @GetMapping("/{id}")
    public Parent getParentById(@PathVariable String id) {
        return parentService.getById(id);
    }

    @PostMapping("/{id}/deposit")
    public Parent deposit(
            @PathVariable String id,
            @RequestBody DepositRequestDTO request
    ) {
        return parentService.deposit(id, request.getAmount());
    }

    @PostMapping("/{id}/withdraw")
    public Parent withdraw(
            @PathVariable String id,
            @RequestBody WithdrawRequestDTO request
    ) {
        System.out.println("Withdraw request: parentId=" + id +
                ", amount=" + request.getAmount() +
                ", description=" + request.getIban());

        return parentService.withdraw(id, request.getAmount());
    }


    @PutMapping("/me")
    public ResponseEntity<Parent> updateProfile(
            Authentication authentication,
            @RequestBody ParentUpdateRequest req
    ) {
        String email = authentication.getName();
        Parent updated = parentService.updateProfile(email, req);
        return ResponseEntity.ok(updated);
    }
}
