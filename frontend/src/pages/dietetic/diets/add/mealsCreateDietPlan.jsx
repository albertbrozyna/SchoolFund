import React, {useEffect} from 'react';
import '../../meals-plan/mealsPlan.css';
import TopNavbar from '../../NavBar.jsx';
import MealPlanCreateDiet from "./MealPlanCreateDiet.jsx";

// add/modify meals section
function MealsCreateDietPlan() {

    useEffect(() => {
        // Background
        document.body.classList.add('meals-plan-bg');

        return () => {
            document.body.classList.remove('meals-plan-bg');
        };
    }, []);

    return (
        <>
            <div className="meals-plan-wrapper">
                <div className="meals-plan-content">
                    <MealPlanCreateDiet/>
                </div>
            </div>
        </>
    );
}

export default MealsCreateDietPlan;
