package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;

import org.app.springapp.service.SchoolClassService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/product")
@RestController
@RequiredArgsConstructor
public class ClassCollectionController {

    private final SchoolClassService productService;


}
