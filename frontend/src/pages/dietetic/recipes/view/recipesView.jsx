import React, {useEffect} from 'react';
import './recipesView.css';
import RecipeViewComponent from './RecipeViewComponent.jsx';

function RecipesView() {
    useEffect(() => {
        document.body.classList.add('recipes-view-bg');

        return () => {
            document.body.classList.remove('recipes-view-bg');
        };
    }, []);

    return (
        <div className="recipes-view-wrapper">
            <RecipeViewComponent />
        </div>
    );
}

export default RecipesView;
