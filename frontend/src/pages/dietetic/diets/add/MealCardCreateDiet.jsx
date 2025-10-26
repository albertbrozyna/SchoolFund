import React from 'react';
import {Button, Card} from 'react-bootstrap';
import {useNavigate} from 'react-router-dom';
import colors from '../../../../constans/colors.js';
import theme from '../../../../constans/theme.js';

const MealCardCreateDiet = ({day, meals, pattern, dayIndex}) => {
    const navigate = useNavigate();

    const handleAdd = () => {
        // Navigate to screen that allows to edit meals
        navigate('/diets/view-day', {
            state: {
                pattern,
                dayIndex,
            }
        });
    };

    return (
        <Card
            className="text-center p-2 mx-2 shadow-sm d-flex flex-column justify-content-between"
            style={{
                width: '220px',
                borderRadius: '16px',
                height: '520px'
            }}
        >
            <div>
                <h5 style={{marginTop: "1rem", marginBottom: "1rem"}}>
                    <span style={{color: colors.primary_green, fontStyle: theme.fonts.heading}}>{day}</span>
                </h5>
                <hr/>
                {/* Scrollable container */}
                <div style={{
                    maxHeight: '380px',  // adjust as needed, less than card height to fit header/button
                    overflowY: 'auto',
                    paddingRight: '8px', // for scrollbar spacing
                    marginBottom: '1rem'
                }}>
                    {meals.length === 0 ? (
                        <div style={{color: '#aaa', fontStyle: theme.fonts.body, marginTop: '2rem', marginBottom: '1rem'}}>
                            No meals planned for this day.
                        </div>
                    ) : (
                        meals.map((meal, idx) => (
                            <div key={idx} className="my-3">
                                <strong style={{fontStyle: theme.fonts.body}}>{meal.time}</strong><br/>
                                <div style={{fontStyle: theme.fonts.body}}>{meal.name}</div>
                                <div style={{color: colors.primary_green, fontStyle: theme.fonts.body}}>{meal.mealType}</div>
                                {idx !== meals.length - 1 && <hr />}
                            </div>
                        ))
                    )}
                </div>

                {/*Edit button*/}
                <Button onClick={handleAdd} variant="success" className={"w-75"}>
                    Edit
                </Button>
            </div>
        </Card>
    );
};

export default MealCardCreateDiet;
