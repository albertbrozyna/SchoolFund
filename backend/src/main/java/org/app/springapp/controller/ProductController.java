package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.dietitian.DietitianResponse;
import org.app.springapp.dto.recipe.ProductDTO;
import org.app.springapp.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.HandlerTypePredicate;

import java.util.List;

@RequestMapping("/api/product")
@RestController
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping("/get/all")
    public ResponseEntity<List<ProductDTO>> getProducts(){
        return ResponseEntity.status(HttpStatus.OK).body(productService.getProducts());
    }

    @GetMapping("/get")
    public ResponseEntity<ProductDTO>getProduct(String productID){
        return ResponseEntity.status(HttpStatus.OK).body(productService.getProduct(productID));
    }

    @PostMapping("/add")
    public ResponseEntity<DietitianResponse>addProduct(@RequestBody ProductDTO productDTO){
        if(productService.addProduct(productDTO) != null){
            return ResponseEntity.status(HttpStatus.OK).body(new DietitianResponse("Product added successfully"));
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new DietitianResponse("Product was not added to database"));
    }


    @GetMapping("/search")
    public ResponseEntity<List<ProductDTO>> getProductsByName(@RequestParam String query){
        return ResponseEntity.status(HttpStatus.OK).body(productService.getProductsStartedWith(query));
    }
}
