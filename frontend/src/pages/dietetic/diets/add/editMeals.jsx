import {useNavigate, useLocation} from 'react-router-dom';
import {useEffect, useState} from 'react';
import {Form, Card, Row, Col, Button, Spinner, Alert} from 'react-bootstrap';
import theme from '../../../../constans/theme.js';
import colors from '../../../../constans/colors.js';
import {RECIPE_API} from '../../../../constans/config.js';
import axios from 'axios';
//"/diets/view-day/modify-meal"
const EditMeals = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchError, setSearchError] = useState(null);
    const [formError, setFormError] = useState(null);

    const { pattern = { days: [] }, dayIndex = 0 } = location.state || {};

    // Get days from pattern
    const [meals, setMeals] = useState([]);

    const days = pattern.days || [];

    // Convert recipes object to array for editing
    useEffect(() => {
        const days = pattern.days || [];
        const recipes = days[dayIndex]?.recipes || {};

        if (recipes && typeof recipes === 'object') {
            const mealsWithTime = Object.entries(recipes).map(([time, recipe]) => ({
                ...recipe,
                scheduledTime: time,
            }));

            mealsWithTime.sort((a, b) => (a.scheduledTime > b.scheduledTime ? 1 : -1));

            setMeals(mealsWithTime);
        } else {
            setMeals([]);
        }
    }, [pattern, dayIndex]);

    const recipeApi = axios.create({baseURL: RECIPE_API, timeout: 5000});

    const handleSearch = async () => {
        if (!searchTerm.trim()) return;
        setLoading(true);
        setSearchError(null);
        try {
            const resp = await recipeApi.get('/search', {params: {query: searchTerm}});
            setResults(resp.data || []);
        } catch (err) {
            setSearchError('Failed to fetch recipes.');
        } finally {
            setLoading(false);
        }
    };

    const handleAddRecipe = (recipe) => {
        if (!meals.find(m => m.recipeId === recipe.recipeId)) {
            setMeals([...meals, {...recipe, scheduledTime: ''}]);
        }
    };

    const handleTimeChange = (id, value) => {
        setMeals(meals.map(meal => meal.recipeId === id ? {...meal, scheduledTime: value} : meal));
    };

    const goBackWithState = () => {
        navigate('/diets/view-day', {
            state: location.state
        });
    };


    const handleSave = () => {
        setFormError(null);

        if (meals.length === 0) {
            setFormError('Please add at least one meal.');
            return;
        }

        const missingTimes = meals.filter(meal => !meal.scheduledTime);
        if (missingTimes.length > 0) {
            setFormError('Please set a time for each meal.');
            return;
        }

        // Sort meals by scheduledTime before building updatedRecipes
        const sortedMeals = [...meals].sort((a, b) => (a.scheduledTime > b.scheduledTime ? 1 : -1));

        // Build recipes object keyed by scheduledTime
        const updatedRecipes = sortedMeals.reduce((acc, meal) => {
            if (meal.scheduledTime) {
                acc[meal.scheduledTime] = { ...meal };
                delete acc[meal.scheduledTime].scheduledTime;
                delete acc[meal.scheduledTime].time; // just in case
            }
            return acc;
        }, {});

        // Update days array with new recipes object at dayIndex
        const updatedDays = [...days];
        updatedDays[dayIndex] = {
            ...updatedDays[dayIndex],
            recipes: updatedRecipes,
        };

        // Navigate back with updated pattern
        navigate('/diets/view-day', {
            state: {
                ...location.state,
                pattern: {
                    ...pattern,
                    days: updatedDays,
                },
                dayIndex,
            },
        });
    };

    const dayLabel = `Day ${dayIndex + 1}`;

    return (
        <div className="d-flex flex-column align-items-center min-vh-100 py-4">
            <h1 style={{
                fontSize: '100px',
                fontWeight: 'bold',
                fontStyle: 'italic',
                color: colors.primary_red,
                fontFamily: theme.fonts.body,
            }}>
                Dietitian<span style={{color: colors.primary_green}}>+</span>
            </h1>

            <Card className="shadow-sm w-100" style={{maxWidth: '900px', position: 'relative'}}>
                <Button
                    variant="outline-secondary"
                    size="sm"
                    style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        zIndex: 10
                    }}
                    onClick={goBackWithState}
                >
                    X
                </Button>

                <Card.Body>
                    <h2 className="text-center mb-4">Add Meals for - {dayLabel}</h2>

                    <Form onSubmit={(e) => {
                        e.preventDefault();
                        handleSearch();
                    }}>
                        <Row className="mb-4 justify-content-center">
                            <Col xs={12} md={10} lg={8}>
                                <Row>
                                    <Col xs={9}>
                                        <Form.Control
                                            type="text"
                                            placeholder="Search recipes..."
                                            value={searchTerm}
                                            onChange={e => setSearchTerm(e.target.value)}
                                        />
                                    </Col>
                                    <Col xs={3}>
                                        <Button variant="primary" type="submit" className="w-100">Search</Button>
                                    </Col>
                                </Row>
                            </Col>
                        </Row>
                    </Form>

                    {loading && <div className="text-center"><Spinner animation="border"/></div>}
                    {searchError && <Alert variant="danger" className="text-center">{searchError}</Alert>}

                    {results.map(rec => (
                        <div key={rec.recipeId} style={{
                            border: '1px solid #ccc',
                            padding: '0.75rem',
                            marginTop: '0.75rem',
                            borderRadius: '8px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            maxWidth: '500px',
                            marginLeft: 'auto',
                            marginRight: 'auto',
                            backgroundColor: '#fafafa'
                        }}>
                            <div style={{maxWidth: '70%'}}>
                                <strong>{rec.name}</strong><br/>
                                <small>{rec.description || ''}</small>
                            </div>
                            <button
                                onClick={() => handleAddRecipe(rec)}
                                disabled={!!meals.find(m => m.recipeId === rec.recipeId)}
                                style={{
                                    padding: '0.4rem 0.8rem',
                                    fontSize: '0.9rem',
                                    backgroundColor: '#5f27cd',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '6px'
                                }}
                            >
                                {meals.find(m => m.recipeId === rec.recipeId) ? 'Added' : 'Add'}
                            </button>
                        </div>
                    ))}

                    <h3 className="text-center mt-4">Selected Meals</h3>

                    {meals.length === 0 ? (
                        <p className="text-center">No meals selected yet.</p>
                    ) : (
                        [...meals]
                        .sort((a, b) => (a.scheduledTime > b.scheduledTime ? 1 : -1))
                        .map(meal => (
                            <Card key={meal.recipeId} className="mb-4 shadow-sm mx-auto p-0"
                                  style={{maxWidth: '700px'}}>
                                <Card.Body>
                                    <h4>
                                        <strong>Time:</strong>{' '}
                                        <Form.Control
                                            type="time"
                                            value={meal.scheduledTime}
                                            onChange={(e) => handleTimeChange(meal.recipeId, e.target.value)}
                                            style={{display: 'inline-block', width: '150px'}}
                                        />
                                    </h4>
                                    <h4 className="text-success mt-2 mb-1"><strong>{meal.name}</strong></h4>
                                    <h5><strong>Type:</strong> {meal.mealType}</h5>

                                    <Row className="text-center mt-2 fw-bold">
                                        <Col>Calories</Col>
                                        <Col>Protein</Col>
                                        <Col>Fats</Col>
                                        <Col>Carbs</Col>
                                    </Row>
                                    <Row className="text-center mb-3">
                                        <Col>{meal.totalKcal.toFixed(2)} kcal</Col>
                                        <Col>{meal.totalProtein.toFixed(2)} g</Col>
                                        <Col>{meal.totalFats.toFixed(2)} g</Col>
                                        <Col>{meal.totalCarbs.toFixed(2)} g</Col>
                                    </Row>

                                    {meal.preparationSteps && (
                                        <p style={{fontSize: '14px', color: '#666'}}>
                                            <strong>Preparation:</strong> {meal.preparationSteps.slice(0, 100)}...
                                        </p>
                                    )}

                                    <div className="text-end">
                                        <Button variant="outline-danger" size="sm"
                                                onClick={() => setMeals(meals.filter(m => m.recipeId !== meal.recipeId))}>
                                            Remove
                                        </Button>
                                    </div>
                                </Card.Body>
                            </Card>
                        ))
                    )}

                    {formError && (
                        <Alert variant="danger" className="text-center fw-bold">
                            {formError}
                        </Alert>
                    )}

                    <div className="d-flex justify-content-center gap-3 mt-4">
                        <Button variant="success" onClick={handleSave}>Save Meals</Button>
                        <Button variant="secondary" onClick={goBackWithState}>Cancel</Button>
                    </div>
                </Card.Body>
            </Card>
        </div>
    );
};

export default EditMeals;
