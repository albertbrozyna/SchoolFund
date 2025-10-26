import React, {useEffect, useState} from 'react';
import './diets.css';
import PatternCard from './PatternCard.jsx';
import {useNavigate} from "react-router-dom";
import axios from "axios";
import  {DIET_API }from '../../../constans/config.js'

const MyDiets = () => {
    const navigate = useNavigate();
    const [myPrivateDiets,setMyPrivateDiets] = useState(null);

    // API for dietetic
    const dieteticApi = axios.create({
        baseURL:DIET_API,
        timeout:5000
    });

    // navigate to add diet
// navigate to add diet
    const handleAdd = () => {
        const user = JSON.parse(localStorage.getItem('user'));
        const emptyPattern = {
            id: null,
            name: '',
            description: '',
            purpose: '',
            dietitianId: user?.id || '',
            privateDiet: null,
            totalCarbs: 0,
            totalFats: 0,
            totalKcal: 0,
            totalProtein: 0,
            days: Array.from({ length: 14 }, () => ({ recipes: {} })),
        };

        navigate('/dietsModifyDiets', {
            state: {
                pattern: emptyPattern,
                isNew: true,
            }
        });
    }

    // Fetch diets from database
    useEffect(() => {
        const fetchDiets = async () => {
            try {
                // Fetch dietitian id from cookie
                const user = JSON.parse(localStorage.getItem('user'));

                // Fetch my diets
                const myDiets = await dieteticApi.get("/private", {
                    params: {
                        dietitianId: user.id
                    }
                });

                setMyPrivateDiets(myDiets);
            } catch (error) {
                console.error("Error fetching diets", error);
            }
        }
        fetchDiets();
    }, []);


    return (
        // My diets
        <div className="right-centered-card">
            <div className="pattern-header">
                <h3 className="card-title">
                    <span>My diets:</span>
                </h3>
                <div className="custom-line"></div>
            </div>

            {/*My diets list*/}
            <div className="pattern-list-scrollable">
                {myPrivateDiets?.data?.length > 0 ? (
                    myPrivateDiets.data.map((pattern, idx) =>
                        pattern ? <PatternCard key={idx} pattern={pattern}/> : null
                    )
                ) : (
                    <p>No diets available.</p>
                )}
            </div>


            <button className="add-pattern-button" type="button" onClick={handleAdd}>Add pattern</button>
        </div>
    );
};

export default MyDiets;
