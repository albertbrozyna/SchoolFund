package org.app.springapp.service;


import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.recipe.ProductDTO;
import org.app.springapp.exception.dietitian.ProductException;
import org.app.springapp.model.Product;
import org.app.springapp.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductService {
    private final ProductRepository productRepository;

    public Product addProduct(ProductDTO productDTO) {
        Product product = Product.builder()
                .productID(productDTO.productID())
                .name(productDTO.name())
                .category(productDTO.category())
                .kcalPerKg(productDTO.kcalPerKg())
                .fatsPerKg(productDTO.fatsPerKg())
                .carbsPerKg(productDTO.carbsPerKg())
                .proteinsPerKg(productDTO.proteinsPerKg())
                .build();

        // Save the product to the database
        return productRepository.save(product);
    }

    // Method used to map Product to ProductDTO
    public ProductDTO mapToDTO(Product product) {
        return new ProductDTO(
                product.getProductID(),
                product.getName(),
                product.getCategory(),
                product.getKcalPerKg(),
                product.getFatsPerKg(),
                product.getCarbsPerKg(),
                product.getProteinsPerKg()
        );
    }

    // Method to get products
    public List<ProductDTO> getProducts(){
        List<Product> products = productRepository.findAll();

        List<ProductDTO> productDTOS = new ArrayList<>();

        for(Product p : products){
            productDTOS.add(mapToDTO(p));
        }
        return productDTOS;
    }


    // Method to get products that starts with letter

    public List< ProductDTO> getProductsStartedWith(String query){
        List<Product> products = productRepository.findByNameContainingIgnoreCase(query);

        List<ProductDTO> productDTOS = new ArrayList<>();

        for(Product p : products){
            productDTOS.add(mapToDTO(p));
        }
        return productDTOS;
    }


    // Method do get product by ID
    public ProductDTO getProduct(String productID){
        Optional<Product> product = productRepository.findById(productID);

        if(product.isEmpty()){
            throw new ProductException("Product with this id doesn't exist");
        }

        return mapToDTO(product.get());
    }

    public long countRecords() {
        return productRepository.count();
    }
}
