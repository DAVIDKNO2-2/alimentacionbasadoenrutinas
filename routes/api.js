const express = require('express');
const router = express.Router();
const controller = require('../controllers/mealPlanController');

// --- Meal Plan Routes ---
// GET all meal plans
router.get('/meal-plans', controller.getAllMealPlans);

// POST a new meal plan
router.post('/meal-plans', controller.createMealPlan);

// PUT to update a meal plan
router.put('/meal-plans/:id', controller.updateMealPlan);

// DELETE a meal plan
router.delete('/meal-plans/:id', controller.deleteMealPlan);


// --- Assignment Routes ---
// Note: The user has not yet requested the assignments table in the DB.
// These routes are placeholders for when that functionality is added.
// I will implement them to return empty/mocked data for now.

// GET all assignments
router.get('/assignments', controller.getAllAssignments);

// POST a new assignment
router.post('/assignments', controller.createAssignment);

// DELETE an assignment
router.delete('/assignments/:id', controller.deleteAssignment);


module.exports = router;
