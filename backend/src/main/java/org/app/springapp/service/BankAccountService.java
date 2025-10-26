package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.model.User;
import org.app.springapp.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BankAccountService {
    private final UserRepository userRepository;



}
