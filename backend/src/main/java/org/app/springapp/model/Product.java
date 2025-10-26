package org.app.springapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "products")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {
    @Id
    private String productID;
    private String name;
    private String category;
    private float kcalPerKg;
    private float fatsPerKg;
    private float carbsPerKg;
    private float proteinsPerKg;
}
