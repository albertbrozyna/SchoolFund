import React from 'react';
import './diets.css';
import {useNavigate} from "react-router-dom";

const PatternCard = ({pattern}) => {
    const navigate = useNavigate();

    // Navigate to dietsModifyDiets
    const handlePatternPlan = () => {
        navigate("/dietsModifyDiets", {
            state: {pattern}
        });
    };

    const lastNonEmptyDayIndex = pattern.days.length - pattern.days.slice().reverse().findIndex(day => day);

    return (
        <div className="pattern-row">
            <div className="pattern-left">
                <div className="pattern-duration"><i style={{fontSize: "12px"}}>
                    {/*Length of the diet*/}
                    {(() => {
                        const reversedDays = [...pattern.days].reverse();
                        const lastValidIndex = reversedDays.findIndex(day =>
                            day.recipes && Object.keys(day.recipes).length > 0
                        );
                        return lastValidIndex !== -1 ? pattern.days.length - lastValidIndex : 0;
                    })()} day(s)

                </i>
                </div>
                {/*Name and purpose*/}
                <div className="pattern-name">{pattern.name}</div>
                <div className="pattern-description">{pattern.purpose}</div>
            </div>
            {/*Button to view pattern plan of diet*/}
            <button className="view-button" type="button" onClick={handlePatternPlan}>View pattern plan</button>
        </div>);
};

export default PatternCard;