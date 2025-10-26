import React, {useEffect} from 'react';
import './mealsPlan.css';
import TopNavbar from '../NavBar.jsx';
import MealPlan from './MealPlan.jsx';

function MealsPlan() {
    useEffect(() => {
        document.body.classList.add('meals-plan-bg');

        return () => {
            document.body.classList.remove('meals-plan-bg');
        };
    }, []);

    return (
        <>
            <TopNavbar />
            <div className="meals-plan-wrapper">
                <div className="meals-plan-content">
                    <MealPlan />
                </div>
            </div>
        </>
    );
}

export default MealsPlan;
