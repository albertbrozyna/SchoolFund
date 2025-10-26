import React, {useEffect} from 'react';
import './clientMealPlan.css';
import ClientTopNavbar from '../ClientNavBar.jsx'
import ClientMealPlan from "./ClientMealPlanView.jsx";

function MealsPlan() {
    useEffect(() => {
        document.body.classList.add('meals-plan-bg');

        return () => {
            document.body.classList.remove('meals-plan-bg');
        };
    }, []);

    return (
        <>
            <ClientTopNavbar />
            <div className="meals-plan-wrapper">
                <div className="meals-plan-content">
                    <ClientMealPlan />
                </div>
            </div>
        </>
    );
}

export default MealsPlan;
