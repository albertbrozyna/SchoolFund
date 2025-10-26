import {
    Card,
    Row,
    Col,
    Button,
    InputGroup,
    FormControl,
    ListGroup,
    Spinner
} from 'react-bootstrap';
import {useNavigate, useLocation} from 'react-router-dom';
import theme from "../../../../constans/theme.js";
import colors from "../../../../constans/colors.js";
import axios from "axios";
import {DIET_API} from "../../../../constans/config.js";
import {useEffect, useState} from "react";

const ChooseDietForClient = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [dietitian, setDietitian] = useState(null);
    const [clientId, setClientId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [results, setResults] = useState([]);
    const [selectedDietId, setSelectedDietId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const {day, date} = location.state || {};

    const dietApi = axios.create({baseURL: DIET_API, timeout: 5000});

    useEffect(() => {
        const storedDietitian = JSON.parse(localStorage.getItem('user'));
        const storedClient = JSON.parse(localStorage.getItem('selectedClient'));

        if (!storedDietitian || !storedClient) {
            console.error('Please select a client first');
            return;
        }

        setDietitian(storedDietitian);
        setClientId(storedClient);
    }, []);

    const handleSearch = async () => {
        if (!searchTerm.trim()) return;
        setLoading(true);
        setError(null);
        try {
            const resp = await dietApi.get('/search', {
                params: {query: searchTerm}
            });
            setResults(resp.data || []);
        } catch (err) {
            console.error('Search error:', err);
            setError('Failed to fetch diets');
        } finally {
            setLoading(false);
        }
    };

    const handleAssignDiet = () => {
        if (!selectedDietId) {
            setError('Please select a diet first.');
            return;
        }

        if (!dietitian || !clientId || !date) {
            setError('Missing user or date information.');
            return;
        }

        const payload = {
            dietitianId: dietitian.id,
            clientId: clientId,
            dietId: selectedDietId,
            startDate: date
        };

        dietApi
            .post('/assign-diet', payload, {withCredentials: true})
            .then(() => {
                alert('Diet successfully assigned!');
                navigate('/mealsPlan');
            })
            .catch(err => {
                console.error('Error assigning diet:', err);
                alert('Failed to assign diet.');
            });
    };

    return (
        <div>
            <h1 style={{
                fontSize: '100px',
                fontWeight: 'bold',
                fontStyle: 'italic',
                color: colors.primary_red,
                fontFamily: theme.fonts.body,
                textAlign: 'center',
                paddingBottom: '20px'
            }}>
                Dietitian<span style={{color: colors.primary_green, fontFamily: theme.fonts.body}}>+</span>
            </h1>

            <Card className="p-4 shadow-sm col-6" style={{margin: 'auto'}}>
                <h2 className="mb-4 text-center">Assign Diet for {day} - {date}</h2>

                <InputGroup className="mb-3">
                    <FormControl
                        placeholder="Search diets..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                    />
                    <Button variant="primary" onClick={handleSearch}>Search</Button>
                </InputGroup>

                {loading && <div className="text-center"><Spinner animation="border"/></div>}
                {error && <p className="text-danger text-center">{error}</p>}

                <ListGroup className="mb-4">
                    {results.map((diet, index) => (
                        <ListGroup.Item
                            key={diet.id}
                            className={`d-flex justify-content-between align-items-center ps-3 ${index === results.length - 1 ? 'mb-0' : ''}`}
                        >
                        <div>
                            <strong>{diet.name}</strong> <i style={{fontSize: "12px", marginLeft: "6px"}}> {diet.days.length} day(s)</i> <br/>
                                <small>{diet.description || 'No description'}</small>
                            </div>
                            <Button
                                variant={selectedDietId === diet.id ? 'secondary' : 'success'}
                                onClick={() => setSelectedDietId(diet.id)}
                            >
                                {selectedDietId === diet.id ? 'Selected' : 'Select'}
                            </Button>
                        </ListGroup.Item>
                    ))}
                </ListGroup>

                <Row className="mt-4">
                    <Col className="d-grid">
                        <Button
                            variant="warning"
                            onClick={handleAssignDiet}
                            disabled={!selectedDietId}
                        >
                            Assign Diet Plan
                        </Button>
                    </Col>
                    <Col className="d-grid">
                        <Button variant="secondary" onClick={() => navigate('/mealsPlan')}>
                            Cancel
                        </Button>
                    </Col>
                </Row>
            </Card>
        </div>
    );
};

export default ChooseDietForClient;
