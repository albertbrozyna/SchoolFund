package org.app.springapp.controller;

import org.app.springapp.entity.Payment;
import org.app.springapp.service.PaymentService;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {
    private final PaymentService service;

    @PostMapping
    public Payment add(@RequestBody Payment p) {
        return service.addPayment(p);
    }

    @GetMapping("/{collectionId}")
    public List<Payment> list(@PathVariable String collectionId) {
        return service.getPaymentsForCollection(collectionId);
    }
}
