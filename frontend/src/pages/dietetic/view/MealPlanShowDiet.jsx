import React, {useEffect, useState} from 'react';
import {Row, Card, Spinner} from 'react-bootstrap';
import {ChevronLeft, ChevronRight, Calendar} from 'react-bootstrap-icons';
import dayjs from 'dayjs';
import {DIET_API} from '../../../constans/config.js';
import axios from 'axios';
import ClientMealCard from "../../client/features/meals-plan/ClientMealCard.jsx";
import {useLocation} from "react-router-dom";

const MealPlanShowDiet = () => {
    const [weekOffset, setWeekOffset] = useState(0);
    const [mealPlanData, setMealPlanData] = useState([]);
    const [loading, setLoading] = useState(true);
    const location = useLocation()

    const dietApi = axios.create({
        baseURL: DIET_API,
        timeout: 5000
    });

    useEffect(() => {
        const dietitian = JSON.parse(localStorage.getItem('user'));
        const clientId = JSON.parse(localStorage.getItem('selectedClient'));
        const state = location.state

        if (!dietitian || !clientId) {
            console.error("Please select a client first");
            setLoading(false);
            return;
        }

        const fetchMeals = async () => {
            try {
                const res = await dietApi.get(`/get/${state.pattern.id}`, {
                    withCredentials: true
                });

                const data = res.data.days;
                console.log(data)

                const formatted = Object.entries(data || {})
                    .map(([date, value]) => {
                        const sortedMealsArray = Object.entries(value.recipes || {})
                            .sort((a, b) => {
                                const [hA, mA] = a[0].split(':').map(Number);
                                const [hB, mB] = b[0].split(':').map(Number);
                                return hA !== hB ? hA - hB : mA - mB;
                            })
                            .map(([time, meal]) => ({ time, ...meal }));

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

    const startOfWeek = 1 + weekOffset * 7;

    const daysPerPage = 7;

    const sortedDates = mealPlanData.map(entry => dayjs(entry.date)).sort((a, b) => a - b);

    if (sortedDates.length === 0) return [];

    const fullWeek = Array.from({ length: daysPerPage }).map((_, idx) => {
        const globalIndex = weekOffset * daysPerPage + idx;
        const entry = mealPlanData[globalIndex];

        return {
            label: `Day ${globalIndex + 1}`,
            date: entry ? entry.date : null,
            meals: entry ? entry.meals : []
        };
    });





    return (
        <>
            <Card className="text-center mt-2 my-1 py-1 shadow-sm" style={{margin: '0 auto'}}>
                <Card.Body className="d-flex justify-content-center align-items-center gap-3">
                    <Calendar size={24}/>
                    <ChevronLeft
                        role="button"
                        onClick={() => {
                            if (weekOffset > 0) setWeekOffset(weekOffset - 1);
                        }}
                        style={{
                            opacity: weekOffset === 0 ? 0.3 : 1,
                            cursor: weekOffset === 0 ? 'not-allowed' : 'pointer'
                        }}
                    />

                    <span>
                    Day: {startOfWeek} - {startOfWeek + 6}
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
                            day={data.label}
                            date={null}
                            meals={data.meals}
                        />
                    ))}
                </Row>
            )}
        </>
    );

};

export default MealPlanShowDiet;
