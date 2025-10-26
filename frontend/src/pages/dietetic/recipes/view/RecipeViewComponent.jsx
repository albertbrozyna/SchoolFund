import React, {useEffect, useState} from 'react';
import {
    Card, Button, Row, Col, CloseButton,
    ListGroup, Modal
} from 'react-bootstrap';
import {useNavigate, useParams} from 'react-router-dom';
import axios from 'axios';
import {IMAGE_PATH, RECIPE_API} from '../../../../constans/config.js';
import './recipeViewComponent.css';

const RecipeViewComponent = () => {
    const {recipeID} = useParams();
    const navigate = useNavigate();

    const [recipe, setRecipe] = useState(null);
    const [error, setError] = useState(null);
    const [showConfirm, setShowConfirm] = useState(false);
    const [imageSrc, setImageSrc] = useState(null);

    const recipeApi = axios.create({
        baseURL: RECIPE_API,
        timeout: 5000
    });

    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const response = await recipeApi.get("/details", {
                    params: {recipeID},
                    withCredentials: true
                });
                setRecipe(response.data);
                console.log(response.data)
                if (response.data?.imageUrl) {
                    setImageSrc(`${IMAGE_PATH}${response.data.imageUrl}`);
                } else {
                    setImageSrc("/placeholder.jpg");
                }

            } catch (error) {
                setError('Failed to load recipe');
                console.log(error)
            }
        };

        fetchRecipe();
    }, [recipeID]);

    const displayUnit = (unit) => {
        const map = {
            GRAM: 'g',
            KILOGRAM: 'kg',
            MILLILITERS: 'ml',
            LITERS: 'l'
        };
        return map[unit] || unit;
    };

    const confirmDelete = () => setShowConfirm(true);
    const cancelDelete = () => setShowConfirm(false);

    const handleDelete = async () => {
        try {
            await axios.delete(`${RECIPE_API}/delete?recipeID=${recipeID}`, {
                withCredentials: true
            });
            navigate("/recipes");
        } catch (error) {
            alert("Error deleting recipe.");
            setShowConfirm(false);
            console.log(error)
        }
    };

    if (error) return <div className="text-danger text-center mt-5">{error}</div>;
    if (!recipe) return <div className="text-center mt-5">Loading recipe...</div>;

    return (
        <>
            <Card className="p-4 shadow recipe-view-card">
                <CloseButton
                    className="recipe-close-btn"
                    onClick={() => navigate("/recipes")}
                />

                <h2 className="recipe-title text-center mb-2">{recipe.name}</h2>
                <h5 className="recipe-subtitle text-center mb-4">{recipe.mealType}</h5>

                <Row className="gy-4">
                    <Col md={6}>

                        <img
                            src={imageSrc}
                            alt="No image found"
                            className="img-fluid rounded recipe-img"
                            onError={(e) => {
                                if (!e.target.src.includes("placeholder.jpg")) {
                                    setImageSrc("/placeholder.jpg");
                                }
                            }}
                        />


                        <div className="d-flex justify-content-between mt-3 gap-2">
                            <Button variant="success" className="w-50"
                                    onClick={() => navigate(`/recipes/edit/${recipeID}`)}>Edit</Button>
                            <Button variant="danger" className="w-50" onClick={confirmDelete}>Delete</Button>
                        </div>
                    </Col>

                    <Col md={4}>
                        <h5 className="section-heading">Ingredients</h5>
                        <ListGroup variant="flush">
                            {recipe.ingredientList?.map((item, idx) => (
                                <ListGroup.Item key={idx} className="ingredient-item">
                                    • <b>{item.product.name}</b> – {item.quantity} {displayUnit(item.unit)}
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    </Col>
                    {recipe && (
                        <>
                            <Col md={2}>
                                <h5 className="section-heading mt-4">Nutrition Facts</h5>
                                <ListGroup variant="flush" className="mb-3">
                                    <ListGroup.Item className="ps-3"><b>Calories: </b>{recipe.totalKcal.toFixed(2)} kcal</ListGroup.Item>
                                    <ListGroup.Item className="ps-3"><b>Protein: </b>{recipe.totalProtein.toFixed(2)} g</ListGroup.Item>
                                    <ListGroup.Item className="ps-3"><b>Fat: </b>{recipe.totalFats.toFixed(2)} g</ListGroup.Item>
                                    <ListGroup.Item className="ps-3"><b>Carbs: </b>{recipe.totalCarbs.toFixed(2)} g</ListGroup.Item>
                                </ListGroup>
                            </Col>
                        </>
                    )}

                </Row>

                <h5 className="section-heading mt-5">Preparation</h5>
                <div className="prep-steps">{recipe.preparationSteps}</div>
            </Card>

            <Modal show={showConfirm} onHide={cancelDelete} centered>
                <Modal.Header closeButton>
                    <Modal.Title className="text-center w-100">Confirm Deletion</Modal.Title>
                </Modal.Header>
                <Modal.Body className="text-center">Are you sure you want to delete this recipe?</Modal.Body>
                <Modal.Footer className="justify-content-center">
                    <Button variant="secondary" className="w-25" onClick={cancelDelete}>Cancel</Button>
                    <Button variant="danger" className="w-25" onClick={handleDelete}>Yes, Delete</Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default RecipeViewComponent;
