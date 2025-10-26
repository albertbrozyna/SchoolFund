import React, {useEffect} from 'react';
import './diets.css';
import TopNavbar from '../NavBar.jsx';
import PublicDiets from './PublicDiets.jsx';
import MyDiets from "./MyDiets.jsx";

function Diets() {
    useEffect(() => {
        document.body.classList.add('diets-bg');

        return () => {
            document.body.classList.remove('diets-bg');
        };
    }, []);

    return (
        <>
            <TopNavbar/>
            <div className="diet-page-wrapper d-flex justify-content-end align-items-center">
                <div className="row">
                    <div className="col-6"><MyDiets/></div>
                    <div className="col-6"><PublicDiets/></div>
                </div>
            </div>
        </>
    );
}

export default Diets;
