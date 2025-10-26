import React, {useEffect, useState} from "react";
import ClientNavBar from "../ClientNavBar.jsx";
import {Card, Spinner, Table, Container} from "react-bootstrap";
import {Calendar, ChevronLeft, ChevronRight} from "react-bootstrap-icons";
import dayjs from "dayjs";
import axios from "axios";
import {DIET_API} from "../../../../constans/config.js";

const ShoppingList = () => {
    const [weekOffset, setWeekOffset] = useState(0);
    const [dailyMeals, setDailyMeals] = useState({});
    const [weeklyIngredients, setWeeklyIngredients] = useState([]);
    const [loading, setLoading] = useState(true);

    const startOfWeek = dayjs().add(weekOffset, 'week').startOf('week');

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        const clientId = user?.id;

        if (!clientId) {
            console.error("Client not logged in");
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`${DIET_API}/shopping-list`, {
                    params: {
                        clientId,
                        startDate: startOfWeek.format('YYYY-MM-DD'),
                        endDate: startOfWeek.add(6, 'day').format('YYYY-MM-DD')
                    }
                });

                setDailyMeals(res.data.dailyMeals || {});
                setWeeklyIngredients(res.data.weeklyIngredients || []);
            } catch (err) {
                console.error("Error fetching data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [weekOffset]);

    const renderDailyMeals = () => {
        return Object.entries(dailyMeals).map(([date, meals]) => (
            <Card key={date} className="mb-4 shadow-sm">
                <Card.Header className="fw-bold">{dayjs(date).format("dddd, MMMM D")}</Card.Header>
                <Table striped bordered hover responsive className="mb-0">
                    <thead>
                    <tr>
                        <th>Recipe</th>
                        <th>Ingredients</th>
                    </tr>
                    </thead>
                    <tbody>
                    {meals.map((recipe, idx) => (
                        <tr key={idx}>
                            <td>{recipe.name}</td>
                            <td>
                                {recipe.ingredientList?.map((i, index) => (
                                    <div key={index}>
                                        {i.product?.name || "Unnamed"} – {i.quantity} {i.unit}
                                    </div>
                                ))}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </Table>
            </Card>
        ));
    };

    const renderSummary = () => (
        <Card className="shadow-sm">
            <Card.Header className="fw-bold">Weekly Summary</Card.Header>
            <Table striped bordered hover responsive className="mb-0">
                <thead>
                <tr>
                    <th>Product</th>
                    <th>Total Quantity</th>
                    <th>Unit</th>
                </tr>
                </thead>
                <tbody>
                {weeklyIngredients.map((item, idx) => (
                    <tr key={idx}>
                        <td>{item.product?.name || "Unnamed"}</td>
                        <td>{item.quantity}</td>
                        <td>{item.unit}</td>
                    </tr>
                ))}
                </tbody>
            </Table>
        </Card>
    );

    return (
        <>
            <ClientNavBar/>
            <div style={{marginTop: "120px"}}>
                <Container className="my-4">
                    <Card className="text-center mb-4 shadow-sm" style={{width: "400px", margin: "auto"}}>
                        <Card.Body className="d-flex justify-content-center align-items-center gap-3">
                            <Calendar size={20}/>
                            <ChevronLeft
                                role="button"
                                onClick={() => setWeekOffset(weekOffset - 1)}
                                style={{cursor: "pointer"}}
                            />
                            <span>
                            {startOfWeek.format('DD MMM')} – {startOfWeek.add(6, 'day').format('DD MMM YYYY')}
                        </span>
                            <ChevronRight
                                role="button"
                                onClick={() => setWeekOffset(weekOffset + 1)}
                                style={{cursor: "pointer"}}
                            />
                        </Card.Body>
                    </Card>

                    {loading ? (
                        <div className="text-center my-5">
                            <Spinner animation="border"/>
                            <p>Loading meal data...</p>
                        </div>
                    ) : (
                        <>
                            {renderDailyMeals()}
                            <div className="my-5">{renderSummary()}</div>
                        </>
                    )}
                </Container>
            </div>
        </>
    );
};

export default ShoppingList;
