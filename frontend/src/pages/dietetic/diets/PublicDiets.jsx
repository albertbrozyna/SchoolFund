import React, {useEffect, useState} from 'react';
import './diets.css';
import PatternCard from './PatternCard.jsx';
import axios from "axios";
import {DIET_API} from "../../../constans/config.js";

const PublicDiets = () => {
    const [publicDiets,setPublicDiets] = useState(null);

    const dieteticApi = axios.create({
        baseURL:DIET_API,
        timeout:5000
    });

    useEffect(() => {
        const fetchDiets = async () => {
            try {
                const pubDiets = await dieteticApi.get("/public")
                console.log(pubDiets)
                setPublicDiets(pubDiets);
                // Fetch my diets
            } catch (error) {
                console.error("Error fetching diets", error);
            }
        }
        fetchDiets()

        }, []);


    return (
        <div className="right-centered-card">
            <div className="pattern-header">
                <h3 className="card-title">
                    <span>Public diets</span>
                </h3>
                <div className="custom-line"></div>
            </div>

            <div className="pattern-list-scrollable">
                {publicDiets?.data?.length > 0 ? (
                    publicDiets.data.map((pattern, idx) => (
                        <PatternCard key={idx} pattern={pattern} />
                    ))
                ) : (
                    <p>No diets available.</p>
                )}
            </div>
        </div>
    );
};

export default PublicDiets;
