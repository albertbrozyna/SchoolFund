import React from 'react';
import { createRoot } from 'react-dom/client';
import './index.css'
import Register from './pages/login-page/register/register.jsx';
import { Route,Routes,BrowserRouter } from 'react-router-dom';
import Login from './pages/login-page/login/login.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import 'bootstrap/dist/css/bootstrap.min.css';
import MealsPlan from './pages/dietetic/meals-plan/mealsPlan.jsx';
import ClientInfo from './pages/dietetic/client-info/clientInfo.jsx';
import Diets from './pages/dietetic/diets/diets.jsx';
import Recipe from './pages/dietetic/recipes/recipe.jsx';
import ChangeClient from './pages/dietetic/change-client/changeClient.jsx';
import AddClient from './pages/dietetic/change-client/add-client/addClient.jsx';
import ModifyDiet from './pages/modifyDiet.jsx';
import DietsModifyDiet from './pages/dietetic/diets/modify/dietsModifyDiet.jsx';
import RecipesView from './pages/dietetic/recipes/view/recipesView.jsx';
import RecipeEdit from './pages/dietetic/recipes/view/edit/RecipeEdit.jsx';
import RecipeAdd from "./pages/dietetic/recipes/add/addRecipe.jsx";
import ReportForm from "./pages/dietetic/client-info/reports/view/report.jsx";
import ClientMealPlan from "./pages/client/features/meals-plan/ClientMealPlan.jsx";
import ClientMyInfo from "./pages/client/features/client-info/clientMyInfo.jsx";
import MealsCreateDietPlan from "./pages/dietetic/diets/add/mealsCreateDietPlan.jsx";
import EditMealFormCreateDiet from "./pages/dietetic/diets/add/EditMealFormCreateDiet.jsx";
import ClientNewReport from "./pages/client/features/client-info/ClientNewReport.jsx";
import ShoppingList from "./pages/client/features/shopping-list/shoppingList.jsx";
import ViewMealForClient from "./pages/dietetic/meals-plan/edit-meal-for-client/viewMealForClient.jsx";
import ModifyMeals from "./pages/dietetic/meals-plan/edit-meal-for-client/modifyMeals.jsx";
import ChooseDietForClient from "./pages/dietetic/meals-plan/edit-meal-for-client/chooseDietForClient.jsx";
import RecipeEditForClient from "./pages/dietetic/meals-plan/edit-meal-for-client/recipeEditForClient.jsx";
import ViewRecipeForClient from "./pages/dietetic/meals-plan/edit-meal-for-client/viewRecipeForClient.jsx";
import ClientViewMealForClient from "./pages/client/features/meals-plan/view/clientViewMealForClient.jsx";
import ClientViewRecipeForClient from "./pages/client/features/meals-plan/view/clientViewRecipeForClient.jsx";
import ModifyMealForClient from "./pages/dietetic/diets/add/modifyMealForClient.jsx";
import EditMeals from "./pages/dietetic/diets/add/editMeals.jsx";
import MealsShowDietPlan from "./pages/dietetic/view/mealsShowDietPlan.jsx";
import ViewRecipeForDiet from "./pages/dietetic/diets/modify/ViewRecipeForDiet.jsx";
import RecipeEditForDiet from "./pages/dietetic/diets/modify/RecipeEditForDiet.jsx";

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
          <Route path="/" element={<Login />} />
          <Route
              path="/changeClient"
              element={
                  <ProtectedRoute>
                      <ChangeClient />
                  </ProtectedRoute>
              }
          />
          <Route path="/register" element={<Register />} />

          <Route path="/clientInfo" element={<ClientInfo />} />
          <Route path="/recipes" element={<Recipe />} />
          <Route path="/addClient" element={<AddClient />} />
          <Route path="/modifyDiet" element={<ModifyDiet />} />
          <Route path="/report/:reportID" element={<ReportForm />} />
          <Route path="/recipesView/:recipeID" element={<RecipesView />} />
          <Route path="/recipes/edit/:recipeID" element={<RecipeEdit />} />
          <Route path="/recipes/add" element={<RecipeAdd/>} />
          <Route path="/client/my-info" element={<ClientMyInfo/>} />
          <Route path="/meals/edit-new-day" element={<EditMealFormCreateDiet/>} />
          <Route path="/shoppingList" element={<ShoppingList/>} />
          <Route path="/meals/client-view-day" element={<ClientViewMealForClient/>} />
          <Route path="/meals/view-day/client-view-recipe" element={<ClientViewRecipeForClient/>}/>

          {/*Meal view dietetic*/}
          <Route path="/mealsPlan" element={<MealsPlan />} />

          <Route path="/clientMealPlan" element={<ClientMealPlan/>} />
          <Route path="/report/clientNewReport" element={<ClientNewReport/>} />
          <Route path="/meals/view-day" element={<ViewMealForClient/>} />
          <Route path="/meals/view-day/view-recipe" element={<ViewRecipeForClient/>}/>
          <Route path="/meals/view-day/modify-meal" element={<ModifyMeals/>}/>
          <Route path="/meals/view-day/choose-diet" element={<ChooseDietForClient/>}/>
          <Route path="/meals/view-day/view-recipe/edit-recipe" element={<RecipeEditForClient/>}/>

          <Route path="/diets" element={<Diets />} />
          <Route path="/dietsModifyDiets" element={<DietsModifyDiet />} />
          <Route path="/diets/new-plan" element={<MealsCreateDietPlan />} />
          <Route path="/diets/view-day" element={<ModifyMealForClient/>}/>
          <Route path="/diets/view-day/modify-meal" element={<EditMeals/>}/>
          <Route path="/diets/show-diet" element={<MealsShowDietPlan/>}/>
          <Route path="/diets/view-day/view-recipe" element={<ViewRecipeForDiet/>}/>
          <Route path="/diets/view-day/view-recipe/edit-recipe" element={<RecipeEditForDiet/>}/>


      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
);