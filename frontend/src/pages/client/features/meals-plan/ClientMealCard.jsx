import {useNavigate} from "react-router-dom";
import dayjs from "dayjs";
import {Button, Card} from "react-bootstrap";
import colors from "../../../../constans/colors.js";
import theme from "../../../../constans/theme.js";
import React from "react";

const ClientMealCard = ({day, date, meals = []}) => {
    const navigate = useNavigate();
    const isToday = dayjs().isSame(dayjs(date), 'day');

    // Go to the meals day plan view
    const handleView = () => {
        navigate('/meals/client-view-day',{
            state:{day,date,meals}
        });
    };

    return (
        <Card
            className="text-center p-2 pb-4 mb-2 mx-2 shadow-sm d-flex flex-column justify-content-between"
            style={{
                width: '220px',
                borderRadius: '16px',
                minHeight: '520px',
                border: isToday ? `2px solid ${colors.primary_green}` : '2px solid #dee2e6'
            }}
        >
            <div>
                <h5 className="my-3">
                    {date !== null && (
                        <>
                            <span style={{color: colors.primary_red, fontStyle: theme.fonts.heading}}>
                                {date}
                            </span>
                            <br/>
                        </>
                    )}
                    <span style={{color: colors.primary_green, fontStyle: theme.fonts.heading}}>{day}</span>
                </h5>
                <hr/>
                {/*If no meals for a day then show it*/}
                {meals.length === 0 ? (
                    <div style={{color: '#aaa', fontStyle: theme.fonts.body, marginTop: '2rem', marginBottom: '1rem'}}>
                        No meals planned for this day.
                    </div>
                ) : (
                    meals.map((meal, idx) => (
                        <div key={idx} className="my-3">
                            <strong style={{fontStyle: theme.fonts.body}}>{meal.time}</strong><br/>
                            <div style={{fontStyle: theme.fonts.body}}>{meal.name}</div>
                            <div
                                style={{color: colors.primary_green, fontStyle: theme.fonts.body}}>{meal.mealType}</div>
                            {idx !== meals.length - 1 && <hr />}
                        </div>
                    ))
                )}
                <Button onClick={handleView} variant="success" className={"w-75"}>
                    View
                </Button>

            </div>
        </Card>
    );
};

export default ClientMealCard;
