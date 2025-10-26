package org.app.springapp.service;


import lombok.RequiredArgsConstructor;
import org.app.springapp.repository.SchoolClassRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SchoolClassService {
    private final SchoolClassRepository schoolClassRepository;


}
