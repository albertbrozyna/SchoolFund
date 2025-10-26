import React, {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {Form, Button, Container, Alert, ListGroup, Spinner, Row, Col} from 'react-bootstrap';
import axios from 'axios';
import {RECIPE_API, IMAGE_PATH} from '../../../../../constans/config.js';
import {PRODUCT_API} from '../../../../../constans/config.js';

const RecipeEdit = () => {
    const {recipeID} = useParams();
    const navigate = useNavigate();
    const [recipe, setRecipe] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);

    // Recipe API
    const recipeApi = axios.create({
        baseURL: RECIPE_API,
        timeout: 5000
    });

    // Product API
    const productApi = axios.create({
        baseURL: PRODUCT_API,
        timeout: 5000
    });

    // Images
    const [imageFile, setImageFile] = useState(null);

    // Product search state
    const [product, setProduct] = useState('');
    const [searchedProducts, setSearchedProducts] = useState([]);
    const [quantity, setQuantity] = useState('');
    const [unit, setUnit] = useState('g');
    const [selectedProduct, setSelectedProduct] = useState(null);

    // Available units
    const units = ['g', 'kg', 'ml', 'l'];

    const toGrams = (quantity, unit) => {
        switch (unit) {
            case 'kg':
                return quantity * 1000;
            case 'g':
                return quantity;
            case 'l':
                return quantity * 1000;
            case 'ml':
                return quantity;

            default:
                return quantity;
        }
    };

    const displayUnit = (unit) => {
        const map = {
            GRAM: 'g',
            KILOGRAM: 'kg',
            MILLILITERS: 'ml',
            LITERS: 'l'
        };
        return map[unit] || unit;
    };

    // Auto calculating carbs, kcal itd
    useEffect(() => {
        if (!recipe || !recipe.ingredientList) {
            return;
        }

        const totals = recipe.ingredientList.reduce((acc, ing) => {
            const grams = toGrams(ing.quantity, displayUnit(ing.unit));

            acc.totalCarbs += (ing.product.carbsPerKg * grams) / 1000;
            acc.totalProtein += (ing.product.proteinsPerKg * grams) / 1000;
            acc.totalFats += (ing.product.fatsPerKg * grams) / 1000;
            acc.totalKcal += (ing.product.kcalPerKg * grams) / 1000;

            return acc;
        }, {
            totalCarbs: 0,
            totalProtein: 0,
            totalFats: 0,
            totalKcal: 0
        });

        // Aktualizujemy recipe z wyliczonymi wartościami
        setRecipe(prev => ({
            ...prev,
            totalCarbs: Number(totals.totalCarbs.toFixed(1)),
            totalProtein: Number(totals.totalProtein.toFixed(1)),
            totalFats: Number(totals.totalFats.toFixed(1)),
            totalKcal: Number(totals.totalKcal.toFixed(1)),
        }));

    }, [recipe?.ingredientList])


    // Handle product search
    const handleSearch = async (searchTerm) => {
        setProduct(searchTerm);
        setError(null);

        try {
            if (searchTerm.length > 2) {
                setIsLoading(true);
                const response = await productApi.get("/search", {
                    params: {query: searchTerm}
                });

                if (response.data.length === 0) {
                    setError({message: `No products found for "${searchTerm}"`, isInfo: true});
                    setSearchedProducts([]);
                } else {
                    setError(null);
                    setSearchedProducts(response.data);
                }
            } else {
                setSearchedProducts([]);
            }
        } catch (err) {
            setError({
                message: err.response?.data?.message || 'Failed to search products',
                status: err.response?.status
            });
            setSearchedProducts([]);
        } finally {
            setIsLoading(false);
        }
    };

    // Handle adding product to recipe
    const handleAddProduct = async (product) => {
        if (!quantity) {
            setError({message: 'Please enter quantity', isInfo: true});
            return;
        }

        if (parseFloat(quantity) <= 0) {
            setError({message: 'Please enter a positive quantity', isInfo: true});
            return;
        }

        const unitMap = {
            g: 'GRAM',
            kg: 'KILOGRAM',
            ml: 'MILLILITERS',
            l: 'LITERS'
        };
        const convertedUnit = unitMap[unit] || 'GRAM';

        const grams = toGrams(parseFloat(quantity), unit);

        const newIngredient = {
            product,
            quantity: parseFloat(quantity),
            unit: convertedUnit,
            nutrition: {
                carbs: +(product.carbsPerKg * grams / 1000).toFixed(1),
                proteins: +(product.proteinsPerKg * grams / 1000).toFixed(1),
                fats: +(product.fatsPerKg * grams / 1000).toFixed(1),
                kcal: +(product.kcalPerKg * grams / 1000).toFixed(1),
            }
        };

        setRecipe(prev => {
            const filteredList = (prev.ingredientList || []).filter(
                ing => ing.product.productID !== product.productID
            );

            return {
                ...prev,
                ingredientList: [...filteredList, newIngredient]
            };
        });

        // Reset search state
        setProduct('');
        setQuantity('');
        setUnit('g');
        setSearchedProducts([]);
        setSelectedProduct(null);

        setError({message: 'Product added/updated in ingredient list', isInfo: true});
    };

    // Fetch recipe data
    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const response = await recipeApi.get(`/details?recipeID=${recipeID}`, {
                    withCredentials: true
                });

                const recipeData = response.data;

                const updatedIngredientList = recipeData.ingredientList.map((ing) => {
                    const grams = toGrams(ing.quantity, displayUnit(ing.unit));

                    return {
                        ...ing,
                        nutrition: {
                            carbs: +(ing.product.carbsPerKg * grams / 1000).toFixed(1),
                            proteins: +(ing.product.proteinsPerKg * grams / 1000).toFixed(1),
                            fats: +(ing.product.fatsPerKg * grams / 1000).toFixed(1),
                            kcal: +(ing.product.kcalPerKg * grams / 1000).toFixed(1),
                        }
                    };
                });

                setRecipe({
                    ...recipeData,
                    ingredientList: updatedIngredientList
                });
            } catch (error) {
                setError('Could not load recipe');
                console.log(error);
            }
        };

        fetchRecipe();
    }, [recipeID]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setRecipe(prev => ({
            ...prev,
            [name]: ['totalKcal', 'totalCarbs', 'totalProtein', 'totalFats'].includes(name)
                ? parseFloat(value)
                : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Frontend validation
        if (recipe.ingredientList.length === 0) {
            setError({message: "Please add at least one ingredient", isInfo: true});
            return;
        }

        if (!recipe.preparationSteps.trim()) {
            setError({message: "Preparation steps cannot be empty", isInfo: true});
            return;
        }

        if (!recipe.name.trim()) {
            setError({message: "Recipe name is required", isInfo: true});
            return;
        }

        if (!recipe.mealType.trim()) {
            setError({message: "Meal type is required", isInfo: true});
            return;
        }


        try {
            // Upload the image file if one was selected
            if (imageFile) {
                const formData = new FormData();
                formData.append("image", imageFile);


                console.log(`${RECIPE_API}/${recipeID}/uploadImage`)
                await axios.post(`${RECIPE_API}/${recipeID}/uploadImage`, formData, {
                    headers: {"Content-Type": "multipart/form-data"},
                    withCredentials: true
                });
            }

            console.log(recipe)

            await axios.put(`${RECIPE_API}/update`, recipe, {
                withCredentials: true
            });

            navigate(`/recipesView/${recipeID}`);
        } catch (error) {
            setError('Failed to update recipe');
            console.log(error)
        }
    };

    //  TODO Loading
    if (!recipe) return <div>Loading...</div>;

    return (
        <Container className="recipe-add-container">
            <h3 className="recipe-title">Edit Recipe</h3>
            <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                    <Form.Label>Recipe Name</Form.Label>
                    <Form.Control
                        type="text"
                        name="name"
                        value={recipe.name}
                        onChange={handleChange}
                        required
                    />
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Meal Type</Form.Label>
                    <Form.Control
                        type="text"
                        name="mealType"
                        value={recipe.mealType}
                        onChange={handleChange}
                    />
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Add ingredients</Form.Label>
                    <Row className="g-2">
                        <Col md={8}>
                            <Form.Control
                                type="search"
                                placeholder="Find products"
                                value={product}
                                onChange={(e) => handleSearch(e.target.value)}
                            />
                        </Col>
                        <Col md={2}>
                            <Form.Control
                                type="number"
                                placeholder="Quantity"
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                                min="0"
                                onKeyDown={(e) => ['e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                                step="0.1"
                            />
                        </Col>
                        <Col md={1}>
                            <Form.Select value={unit} onChange={(e) => setUnit(e.target.value)}>
                                {units.map(u => <option key={u} value={u}>{u}</option>)}
                            </Form.Select>
                        </Col>
                        <Col md={1}>
                            <Button
                                className="recipe-button"
                                onClick={() => selectedProduct && handleAddProduct(selectedProduct)}
                                disabled={!selectedProduct}
                            >
                                Add
                            </Button>
                        </Col>
                    </Row>
                </Form.Group>

                {isLoading && <Spinner animation="border" size="sm" className="ms-2"/>}
                {error && (
                    <Alert variant={error.isInfo ? "info" : "danger"} className="mt-2">
                        {error.message}
                    </Alert>
                )}

                {searchedProducts.length > 0 && (
                    <ListGroup className="mt-3">
                        {searchedProducts.map(product => {
                            const isSelected = selectedProduct?.productID === product.productID;
                            return (
                                <ListGroup.Item
                                    key={product.productID}
                                    as="button"
                                    active={isSelected}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setSelectedProduct(product);
                                    }}
                                    className={`d-flex justify-content-between align-items-center search-item ${isSelected ? 'active-item' : ''}`}
                                >
                                    <div className="d-flex align-items-center gap-2">
                                        {isSelected && <span className="text-success">✓</span>}

                                        <strong>{product.name}</strong>
                                        <div className="text-muted small">
                                            {product.category} | {(() => {
                                            const grams = toGrams(parseFloat(quantity || 0), unit);
                                            const kcal = (product.kcalPerKg * grams) / 1000;
                                            const carbs = (product.carbsPerKg * grams) / 1000;
                                            const proteins = (product.proteinsPerKg * grams) / 1000;
                                            const fats = (product.fatsPerKg * grams) / 1000;

                                            return `${kcal.toFixed(1)} kcal | ${carbs.toFixed(1)}g carbs | ${proteins.toFixed(1)}g proteins | ${fats.toFixed(1)}g fats`;
                                        })()}
                                        </div>
                                    </div>
                                </ListGroup.Item>
                            );
                        })}
                    </ListGroup>
                )}


                {recipe.ingredientList?.length > 0 && (
                    <>
                        <div className="mt-4 recipe-section">
                            <h5>Current Ingredients</h5>
                            <ListGroup>
                                {recipe.ingredientList.map((ing, index) => (
                                    <ListGroup.Item
                                        key={index}
                                        className="p-3 d-flex justify-content-between align-items-center"
                                    >
                                        <div>
                                            <strong>{ing.product.name}</strong> – {ing.quantity} {displayUnit(ing.unit)}
                                            {ing.nutrition && (
                                                <div className="text-muted small">
                                                    {ing.nutrition.kcal} kcal | {ing.nutrition.carbs}g carbs
                                                    | {ing.nutrition.proteins}g proteins | {ing.nutrition.fats}g fats
                                                </div>
                                            )}
                                        </div>

                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={() =>
                                                setRecipe(prev => ({
                                                    ...prev,
                                                    ingredientList: prev.ingredientList.filter((_, i) => i !== index)
                                                }))
                                            }
                                        >
                                            Remove
                                        </Button>
                                    </ListGroup.Item>
                                ))}
                            </ListGroup>
                        </div>

                        <Form.Group className="mb-3 mt-4">
                            <Form.Label>Total Nutrition</Form.Label>
                            <Row className="g-2">
                                <Col>
                                    <Form.Label>Total Calories</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="totalKcal"
                                        placeholder="Calories"
                                        value={recipe.totalKcal}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                    />
                                </Col>
                                <Col>
                                    <Form.Label>Total Carbs</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="totalCarbs"
                                        placeholder="Carbs (g)"
                                        value={recipe.totalCarbs}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                    />
                                </Col>
                                <Col>
                                    <Form.Label>Total Protein</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="totalProtein"
                                        placeholder="Proteins (g)"
                                        value={recipe.totalProtein}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                    />
                                </Col>
                                <Col>
                                    <Form.Label>Total Fats</Form.Label>
                                    <Form.Control
                                        type="number"
                                        name="totalFats"
                                        placeholder="Fats (g)"
                                        value={recipe.totalFats}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                    />
                                </Col>
                            </Row>
                        </Form.Group>

                    </>
                )}

                <Form.Group className="mb-3 mt-4">
                    <Form.Label>Preparation Steps</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={5}
                        name="preparationSteps"
                        value={recipe.preparationSteps}
                        onChange={handleChange}
                    />
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Recipe Image</Form.Label>
                    <Form.Control
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                            const file = e.target.files[0];
                            setImageFile(file);
                            if (file) {
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                    setPreviewImage(reader.result);
                                };
                                reader.readAsDataURL(file);
                            } else {
                                setPreviewImage(null);
                            }
                        }}
                    />

                </Form.Group>

                {(previewImage || recipe.imageUrl) && (
                    <div className="mb-3 text-center">
                        <img
                            src={previewImage || `${IMAGE_PATH}${recipe.imageUrl}`}
                            alt="Recipe Preview"
                            style={{
                                maxWidth: '100%',
                                maxHeight: '300px',
                                objectFit: 'contain',
                                display: 'block',
                                margin: '0 auto'
                            }}
                        />
                    </div>
                )}

                <div className="d-flex justify-content-end gap-2 mt-3">
                    <Button
                        type="button"
                        variant="outline-secondary"
                        onClick={() => navigate('/recipes')}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" className="recipe-button">Save Changes</Button>
                </div>
            </Form>
        </Container>
    );
};

export default RecipeEdit;