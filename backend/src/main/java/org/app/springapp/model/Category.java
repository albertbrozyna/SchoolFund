package org.app.springapp.model;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "Categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Category {
    String name;
}
