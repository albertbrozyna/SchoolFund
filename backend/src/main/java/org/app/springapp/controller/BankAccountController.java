package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.service.BankAccountService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/v1/accounts")
@RequiredArgsConstructor
public class BankAccountController {

    private final BankAccountService bankAccountService;

    @GetMapping("/{userId}/balance")
    public ResponseEntity<BigDecimal> getBalance(@PathVariable String userId) {
        return ResponseEntity.ok(bankAccountService.getBalance(userId));
    }

    @PostMapping("/{userId}/deposit")
    public ResponseEntity<Void> deposit(@PathVariable String userId, @RequestParam BigDecimal amount) {
        bankAccountService.depositToAccount(userId, amount);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{userId}/withdraw")
    public ResponseEntity<Void> withdraw(@PathVariable String userId, @RequestParam BigDecimal amount) {
        bankAccountService.withdrawFromAccount(userId, amount);
        return ResponseEntity.ok().build();
    }
}