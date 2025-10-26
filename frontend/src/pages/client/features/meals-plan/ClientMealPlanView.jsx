import React, {useEffect, useState} from 'react';
import {Row, Card, Spinner} from 'react-bootstrap';
import {ChevronLeft, ChevronRight, Calendar} from 'react-bootstrap-icons';
import dayjs from 'dayjs';
import {DIET_API} from "../../../../constans/config.js";
import axios from 'axios';
import ClientMealCard from "./ClientMealCard.jsx";

const ClientMealPlan = () => {
    const [weekOffset, setWeekOffset] = useState(0);
    const [mealPlanData, setMealPlanData] = useState([]);
    const [loading, setLoading] = useState(true);

    const dietApi = axios.create({
        baseURL: DIET_API,
        timeout: 5000
    });

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        const clientId = user?.id;

        if (!clientId) {
            console.error("Client not logged in");
            setLoading(false);
            return;
        }

        const fetchMeals = async () => {
            try {
                const res = await dietApi.get(`/meals-plan-client`, {
                    params: {clientId},
                    withCredentials: true
                });

                const data = res.data;

                const formatted = Object.entries(data || {}).map(([date, value]) => {
                    const sortedMealsArray = Object.entries(value.recipes || {})
                        .sort(([aTime], [bTime]) => {
                            const [hA, mA] = aTime.split(':').map(Number);
                            const [hB, mB] = bTime.split(':').map(Number);
                            return hA !== hB ? hA - hB : mA - mB;
                        })
                        .map(([time, meal]) => ({
                            time,
                            ...meal
                        }));

                    return {
                        date,
                        meals: sortedMealsArray
                    };
                });

                setMealPlanData(formatted);
            } catch (err) {
                console.error('Error fetching meal plan:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchMeals();
    }, []);

    const startOfWeek = dayjs().add(weekOffset, 'week').startOf('week');

    const fullWeek = Array.from({length: 7}).map((_, idx) => {
        const date = startOfWeek.add(idx, 'day');
        const found = mealPlanData.find(entry => dayjs(entry.date).isSame(date, 'day'));

        return {
            date: date.format('YYYY-MM-DD'),
            day: date.format('dddd'),
            meals: found ? found.meals : []
        };
    });

    return (
        <>
            <Card className="text-center mt-5 py-1 shadow-sm" style={{margin: '0 auto', width: "400px"}}>
                <Card.Body className="d-flex justify-content-center align-items-center gap-3">
                    <Calendar size={24}/>
                    <ChevronLeft role="button" onClick={() => setWeekOffset(weekOffset - 1)}/>
                    <span>
                        {startOfWeek.format('DD')} - {startOfWeek.add(6, 'day').format('DD MMMM YYYY')}
                    </span>
                    <ChevronRight role="button" onClick={() => setWeekOffset(weekOffset + 1)}/>
                </Card.Body>
            </Card>

            {loading ? (
                <div className="text-center my-5">
                    <Spinner animation="border"/>
                </div>
            ) : (
                <Row className="justify-content-center flex-nowrap overflow-auto px-4">
                    {fullWeek.map((data, idx) => (
                        <ClientMealCard
                            key={idx}
                            day={data.day}
                            date={data.date}
                            meals={data.meals}
                        />
                    ))}
                </Row>
            )}
        </>
    );
};

export default ClientMealPlan;
