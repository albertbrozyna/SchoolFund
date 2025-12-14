package org.app.springapp.controller;

import org.app.springapp.entity.Withdrawal;
import org.app.springapp.service.WithdrawalService;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import java.util.List;

@RestController
@RequestMapping("/api/withdrawals")
@RequiredArgsConstructor
public class WithdrawalController {
    private final WithdrawalService service;

    @PostMapping
    public Withdrawal add(@RequestBody Withdrawal w) {
        return service.addWithdrawal(w);
    }

    @GetMapping("/{collectionId}")
    public List<Withdrawal> list(@PathVariable String collectionId) {
        return service.getWithdrawalsForCollection(collectionId);
    }
}
