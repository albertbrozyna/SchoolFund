import React, { useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Form, Button, Container, Alert, ListGroup, Spinner, Row, Col } from 'react-bootstrap';
import axios from 'axios';
import { PRODUCT_API } from '../../../../constans/config';

const displayUnit = (unit) => {
    const map = {
        GRAM: 'g',
        KILOGRAM: 'kg',
        MILLILITERS: 'ml',
        LITERS: 'l'
    };
    return map[unit] || unit;
};

const toGrams = (quantity, unit) => {
    switch (unit) {
        case 'kg': return quantity * 1000;
        case 'l': return quantity * 1000;
        case 'g':
        case 'ml':
        default: return quantity;
    }
};

const RecipeEditForClient = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { day, date, meals, recipe: recipeData } = location.state || {};

    const [recipe, setRecipe] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const [product, setProduct] = useState('');
    const [searchedProducts, setSearchedProducts] = useState([]);
    const [quantity, setQuantity] = useState('');
    const [unit, setUnit] = useState('g');
    const [selectedProduct, setSelectedProduct] = useState(null);

    const productApi = axios.create({ baseURL: PRODUCT_API, timeout: 5000 });

    const totals = useMemo(() => {
        return (recipe?.ingredientList || []).reduce((acc, ing) => {
            const grams = toGrams(ing.quantity, displayUnit(ing.unit));
            acc.totalCarbs += (ing.product.carbsPerKg * grams) / 1000;
            acc.totalProtein += (ing.product.proteinsPerKg * grams) / 1000;
            acc.totalFats += (ing.product.fatsPerKg * grams) / 1000;
            acc.totalKcal += (ing.product.kcalPerKg * grams) / 1000;
            return acc;
        }, { totalCarbs: 0, totalProtein: 0, totalFats: 0, totalKcal: 0 });
    }, [recipe?.ingredientList]);

    useEffect(() => {
        if (recipeData) {
            setRecipe({
                ...recipeData,
                totalCarbs: recipeData.totalCarbs ?? 0,
                totalProtein: recipeData.totalProtein ?? 0,
                totalFats: recipeData.totalFats ?? 0,
                totalKcal: recipeData.totalKcal ?? 0,
            });
        }
    }, [recipeData]);

    useEffect(() => {
        if (recipe) {
            setRecipe(prev => ({
                ...prev,
                totalCarbs: prev.totalCarbs ? prev.totalCarbs : +totals.totalCarbs.toFixed(1),
                totalProtein: prev.totalProtein ? prev.totalProtein : +totals.totalProtein.toFixed(1),
                totalFats: prev.totalFats ? prev.totalFats : +totals.totalFats.toFixed(1),
                totalKcal: prev.totalKcal ? prev.totalKcal : +totals.totalKcal.toFixed(1),
            }));
        }
    }, [totals]);

    const handleSearch = async (q) => {
        setProduct(q);
        if (q.length < 3) {
            setSearchedProducts([]);
            return;
        }
        setIsLoading(true);
        try {
            const resp = await productApi.get('/search', { params: { query: q } });
            setSearchedProducts(resp.data);
            if (resp.data.length === 0) {
                setError({ message: `No products found for "${q}"`, isInfo: true });
            } else {
                setError(null);
            }
        } catch {
            setError({ message: 'Failed to search products' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddProduct = () => {
        if (!selectedProduct || !quantity || parseFloat(quantity) <= 0) {
            setError({ message: 'Valid product & quantity required', isInfo: true });
            return;
        }
        const unitMap = { g: 'GRAM', kg: 'KILOGRAM', ml: 'MILLILITERS', l: 'LITERS' };
        const grams = toGrams(parseFloat(quantity), unit);
        const newIng = {
            product: selectedProduct,
            quantity: parseFloat(quantity),
            unit: unitMap[unit],
            nutrition: {
                carbs: +(selectedProduct.carbsPerKg * grams / 1000).toFixed(1),
                proteins: +(selectedProduct.proteinsPerKg * grams / 1000).toFixed(1),
                fats: +(selectedProduct.fatsPerKg * grams / 1000).toFixed(1),
                kcal: +(selectedProduct.kcalPerKg * grams / 1000).toFixed(1),
            }
        };
        setRecipe(prev => {
            const list = prev.ingredientList.filter(ing => ing.product.productID !== selectedProduct.productID);
            return { ...prev, ingredientList: [...list, newIng] };
        });
        setProduct('');
        setQuantity('');
        setUnit('g');
        setSearchedProducts([]);
        setSelectedProduct(null);
        setError({ message: 'Product added', isInfo: true });
    };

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

        if (!recipe.ingredientList.length) {
            return setError({ message: 'Add at least one ingredient', isInfo: true });
        }

        if (!recipe.name?.trim() || !recipe.preparationSteps?.trim()) {
            return setError({ message: 'Name and preparation cannot be empty', isInfo: true });
        }

        const updatedMeals = meals.map(m => {
            return m.recipeId === recipe.recipeId ? recipe : m;
        });

        navigate("/meals/view-day/view-recipe", {
            state: {
                day,
                date,
                meals: updatedMeals,
                recipe
            }
        });
    };

    if (!recipe) return <div>Loading...</div>;

    return (
        <Container className="recipe-add-container">
            <h3 className="recipe-title">Edit Recipe</h3>
            <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                    <Form.Label>Recipe Name</Form.Label>
                    <Form.Control type="text" name="name" value={recipe.name} onChange={handleChange} required />
                </Form.Group>

                <Form.Group className="mb-3">
                    <Form.Label>Meal Type</Form.Label>
                    <Form.Control type="text" name="mealType" value={recipe.mealType || ''} onChange={handleChange} />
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
                            <Form.Control type="number" placeholder="Qty"
                                          value={quantity}
                                          onChange={e => setQuantity(e.target.value)}
                                          min="0"
                                          step="0.1"
                                          onKeyDown={e => ['e', 'E', '+', '-'].includes(e.key) && e.preventDefault()}
                            />
                        </Col>
                        <Col md={1}>
                            <Form.Select value={unit} onChange={e => setUnit(e.target.value)}>
                                {['g', 'kg', 'ml', 'l'].map(u => <option key={u} value={u}>{u}</option>)}
                            </Form.Select>
                        </Col>
                        <Col md={1}>
                            <Button type="button" variant="primary" onClick={handleAddProduct} disabled={!selectedProduct}>Add</Button>
                        </Col>
                    </Row>
                </Form.Group>

                {isLoading && <Spinner animation="border" size="sm" className="ms-2" />}
                {error && <Alert variant={error.isInfo ? 'info' : 'danger'} className="mt-2">{error.message}</Alert>}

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
                                            <div className="text-muted small">
                                                {ing.product.category} | {(() => {
                                                const grams = toGrams(parseFloat(ing.quantity || 0), ing.unit);
                                                const kcal = (ing.product.kcalPerKg * grams) / 1000;
                                                const carbs = (ing.product.carbsPerKg * grams) / 1000;
                                                const proteins = (ing.product.proteinsPerKg * grams) / 1000;
                                                const fats = (ing.product.fatsPerKg * grams) / 1000;

                                                return `${kcal.toFixed(1)} kcal | ${carbs.toFixed(1)}g carbs | ${proteins.toFixed(1)}g proteins | ${fats.toFixed(1)}g fats`;
                                            })()}
                                            </div>
                                        </div>

                                        <div></div>

                                        <Button
                                            variant="outline-danger"
                                            size="sm"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                setRecipe(prev => ({
                                                    ...prev,
                                                    ingredientList: prev.ingredientList.filter((_, i) => i !== index)
                                                }))
                                            }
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
                    <Form.Control as="textarea" rows={5} name="preparationSteps" value={recipe.preparationSteps || ''}
                                  onChange={handleChange}/>
                </Form.Group>

                <div className="d-flex justify-content-end gap-2 mt-3">
                    <Button variant="outline-secondary" onClick={() => navigate("/meals/view-day/view-recipe", {
                        state: {day, date, meals, recipe: recipeData}
                    })}>Cancel</Button>
                    <Button type="submit" variant="success">Save Changes</Button>
                </div>
            </Form>
        </Container>
    );
};

export default RecipeEditForClient;
