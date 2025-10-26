import React from 'react';
import { Card, Button, Row, Col } from 'react-bootstrap';
import { useNavigate } from "react-router-dom";

const RecipeItem = ({ recipe }) => {
    const navigate = useNavigate();

    const handleView = () => {
        navigate(`/recipesView/${recipe.recipeId}`);
    };

    return (
        <Card className="recipe-item px-3 py-2 my-2">
            <Row className="align-items-center">
                <Col>
                    <strong className="recipe-title-text mb-0">{recipe.name}</strong>
                    <div className="text-muted small d-flex flex-wrap">
                        <div className="me-2">{recipe.mealType}</div>
                        <div className="me-2">Cals: {recipe.totalKcal.toFixed(2)} kcal</div>
                        <div className="me-2">Protein: {recipe.totalProtein.toFixed(2)} g</div>
                        <div className="me-2">Fats: {recipe.totalFats.toFixed(2)} g</div>
                        <div className="me-2">Carbs: {recipe.totalCarbs.toFixed(2)} g</div>
                    </div>
                </Col>
                <Col xs="auto" className="d-flex align-items-center">
                    <Button className="view-button" size="sm" onClick={handleView}>View</Button>
                </Col>
            </Row>
        </Card>
    );
};

export default RecipeItem;
