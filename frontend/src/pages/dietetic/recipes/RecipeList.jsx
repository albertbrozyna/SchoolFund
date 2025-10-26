import React, { useState,useEffect } from 'react';
import { Card, Button } from 'react-bootstrap';
import RecipeItem from './RecipeItem.jsx';
import { RECIPE_API } from '../../../constans/config.js'
import axios from 'axios';
import {useNavigate} from "react-router-dom";

const RecipeList = () => {
    const [recipes, setRecipes] = useState([]);
    const navigate = useNavigate();

    const fetchRecipes = async () => {
    try {
        const response = await axios.get(`${RECIPE_API}/get/all`, {
            withCredentials: true
        });

        setRecipes(response.data); // Set recipes here

    } catch (error) {
        console.error("Error fetching recipes:", error);
    }
}


useEffect(() => {
    fetchRecipes();
}, []);


return (
    <Card className="p-5 shadow card">
        <div className="position-relative text-center mb-3">
            <h2 className="recipe-title m-0">Recipes</h2>
            <Button className="add-recipe-btn position-absolute end-0 top-50 translate-middle-y" style={{fontSize: "15px"}} onClick={(e) => {navigate("/recipes/add")}}>
                Add recipe
            </Button>
        </div>
        <hr className="recipe-divider" />
        <div className="recipe-scroll-area">
            {recipes.map((recipe, idx) => (
                <RecipeItem key={idx} recipe={recipe} />
            ))}
        </div>
    </Card>
);
};

export default RecipeList;
