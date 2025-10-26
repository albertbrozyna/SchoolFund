package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.service.ChatService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/v1/client-report")
@RestController
@RequiredArgsConstructor
public class TransactionController {
    private final ChatService clientReportService;





}
