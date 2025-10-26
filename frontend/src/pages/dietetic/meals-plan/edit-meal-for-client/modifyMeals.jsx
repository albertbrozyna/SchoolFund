import {useNavigate, useLocation} from 'react-router-dom';
import {useEffect, useState} from 'react';
import {Form, Card, Row, Col, Button, Spinner, Alert} from 'react-bootstrap';
import theme from '../../../../constans/theme.js';
import colors from '../../../../constans/colors.js';
import {DIET_API, RECIPE_API} from '../../../../constans/config.js';
import axios from 'axios';

const ModifyMeals = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [dietitian, setDietitian] = useState(null);
    const [clientId, setClientId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchError, setSearchError] = useState(null);
    const [formError, setFormError] = useState(null);

    const {day, date} = location.state || {};

    // Ładujemy z localStorage lub bierzemy initialMeals z location.state
    const [meals, setMeals] = useState(() => {
        const storedMealsRaw = localStorage.getItem(`meals_${date}`);
        if (storedMealsRaw) {
            try {
                const parsed = JSON.parse(storedMealsRaw);
                return parsed.map(m => ({...m, scheduledTime: m.scheduledTime || m.time || ''}));
            } catch {
                return (location.state?.meals || []).map(m => ({...m, scheduledTime: m.time || ''}));
            }
        }
        return (location.state?.meals || []).map(m => ({...m, scheduledTime: m.time || ''}));
    });

    const recipeApi = axios.create({baseURL: RECIPE_API, timeout: 5000});
    const dietApi = axios.create({baseURL: DIET_API, timeout: 5000});

    useEffect(() => {
        const storedDietitian = JSON.parse(localStorage.getItem('user'));
        const storedClient = JSON.parse(localStorage.getItem('selectedClient'));
        if (storedDietitian && storedClient) {
            setDietitian(storedDietitian);
            setClientId(storedClient);
        } else {
            console.error('Dietitian or client info missing.');
        }
    }, []);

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
            setMeals(prev => [...prev, {...recipe, scheduledTime: ''}]);
        }
    };

    const handleTimeChange = (id, value) => {
        setMeals(meals.map(meal => meal.recipeId === id ? {...meal, scheduledTime: value} : meal));
    };

    const handleSave = async () => {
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

        const mealMap = meals.reduce((acc, meal) => {
            const {scheduledTime, ...rest} = meal;
            acc[scheduledTime] = rest;
            return acc;
        }, {});

        try {
            await dietApi.put('/update-day', mealMap, {
                params: {
                    dietitianId: dietitian.id,
                    clientId,
                    date
                },
                withCredentials: true
            });

            // Zapis do localStorage
            localStorage.setItem(`meals_${date}`, JSON.stringify(meals));

            navigate('/mealsPlan');
        } catch (err) {
            setFormError('An error occurred while saving meals.');
            console.error(err);
        }
    };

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
                    onClick={() => navigate(-1)}
                >
                    X
                </Button>

                <Card.Body>
                    <h2 className="text-center mb-4">Add Meals for {day} - {date}</h2>

                    {/* Centered Search */}
                    <Form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSearch();
                        }}
                    >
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
                                        <Button variant="primary" type="submit" className="w-100">
                                            Search
                                        </Button>
                                    </Col>
                                </Row>
                            </Col>
                        </Row>
                    </Form>

                    {loading && <div className="text-center"><Spinner animation="border"/></div>}
                    {searchError && <Alert variant="danger" className="text-center">{searchError}</Alert>}

                    {/* Results with smaller cards */}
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
                        meals.map(meal => (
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
                        <Button variant="secondary" onClick={() => navigate('/mealsPlan')}>Cancel</Button>
                    </div>
                </Card.Body>
            </Card>
        </div>
    );
};

export default ModifyMeals;
