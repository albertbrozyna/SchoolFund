import React, {useEffect} from 'react';
import './dietsModifyDiet.css';
import AddPatternForm from './AddPatternForm.jsx';
import {useLocation} from "react-router-dom";


function DietsModifyDiet() {
    // Fetch pattern from the location
    const location = useLocation();
    const pattern = location.state?.pattern;

    useEffect(() => {
        // Background
        document.body.classList.add('diets-modify-diets-bg');

        return () => {
            document.body.classList.remove('diets-modify-diets-bg');
        };
    }, []);

    // Modify diets screen /dietsModifyDiets
    return (
        <div className="d-flex align-items-center justify-content-center vh-100">
            <AddPatternForm pattern={pattern}/>
        </div>
    );
}

export default DietsModifyDiet;
