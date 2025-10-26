import React, {useEffect} from 'react';
import './modifyDiet.css';
import ViewMealForClient from './dietetic/meals-plan/edit-meal-for-client/viewMealForClient.jsx';

function ModifyDiet() {
    useEffect(() => {
        document.body.classList.add('modify-diet-bg');

        return () => {
            document.body.classList.remove('modify-diet-bg');
        };
    }, []);

    return (
        <div className="d-flex align-items-center justify-content-center vh-100">
            <ViewMealForClient />
        </div>
    );
}

export default ModifyDiet;
