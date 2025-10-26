package org.app.springapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.util.List;


@Builder
@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "Diets")
public class Diet {
    @Id
    private String id;
    // Diet is private or public
    private Boolean privateDiet;
    String name;
    String description;
    private String purpose;
    // Author of diet
    private String dietitianId;

    private float totalKcal;
    private float totalProtein;
    private float totalFats;
    private float totalCarbs;

    List<DietDay>days;

}
