package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.model.User;
import org.app.springapp.service.InvitationService;
import org.app.springapp.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/dietetic")
@RequiredArgsConstructor
public class InvitationController {
    private final InvitationService dieteticService;
    private final UserService userService;



}
