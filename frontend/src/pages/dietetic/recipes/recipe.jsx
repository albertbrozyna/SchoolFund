import React, {useEffect} from 'react';
import './recipe.css';
import TopNavbar from '../NavBar.jsx';
import RecipeList from './RecipeList.jsx';

function Recipe() {
    useEffect(() => {
        document.body.classList.add('recipe-bg');

        return () => {
            document.body.classList.remove('recipe-bg');
        };
    }, []);

    return (
        <>
            <TopNavbar />
            <div className="recipe-page-wrapper">
                <div className="recipe-container">
                    <RecipeList />
                </div>
            </div>
        </>
    );
}

export default Recipe;
