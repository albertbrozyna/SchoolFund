import React, {useEffect} from 'react';
import '../meals-plan/mealsPlan.css';
import TopNavbar from '../NavBar.jsx';
import MealPlanShowDiet from "./MealPlanShowDiet.jsx";

function MealsShowDietPlan() {
    useEffect(() => {
        document.body.classList.add('meals-plan-bg');

        return () => {
            document.body.classList.remove('meals-plan-bg');
        };
    }, []);

    return (
        <>
            <div className="meals-plan-wrapper">
                <div className="meals-plan-content">
                    <MealPlanShowDiet />
                </div>
            </div>
        </>
    );
}

export default MealsShowDietPlan;
