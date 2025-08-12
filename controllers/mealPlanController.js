const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// --- MealPlan Controllers ---

const getAllMealPlans = async (req, res) => {
  try {
    const mealPlans = await prisma.mealPlan.findMany({
      include: {
        meals: true, // Include the related meals for each meal plan
      },
      orderBy: {
        createdAt: 'desc',
      }
    });
    res.json(mealPlans);
  } catch (error) {
    console.error("Failed to get meal plans:", error);
    res.status(500).json({ error: "Failed to retrieve meal plans" });
  }
};

const createMealPlan = async (req, res) => {
  const { name, description, startDate, endDate, meals } = req.body;

  if (!name || !startDate || !endDate) {
    return res.status(400).json({ message: 'Meal plan name, start date, and end date are required' });
  }

  try {
    const newMealPlan = await prisma.mealPlan.create({
      data: {
        name,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        meals: {
          create: meals.map(meal => ({
            name: meal.name,
            description: meal.description,
            type: meal.type,
          })),
        },
      },
      include: {
        meals: true,
      },
    });
    res.status(201).json(newMealPlan);
  } catch (error) {
    console.error("Failed to create meal plan:", error);
    res.status(500).json({ error: "Failed to create meal plan" });
  }
};

const updateMealPlan = async (req, res) => {
  const { id } = req.params;
  const { name, description, startDate, endDate, meals } = req.body;

  if (!name || !startDate || !endDate) {
    return res.status(400).json({ message: 'Meal plan name, start date, and end date are required' });
  }

  try {
    const updatedMealPlan = await prisma.$transaction(async (tx) => {
      await tx.meal.deleteMany({
        where: { mealPlanId: parseInt(id) },
      });

      const mealPlan = await tx.mealPlan.update({
        where: { id: parseInt(id) },
        data: {
          name,
          description,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          meals: {
            create: meals.map(meal => ({
              name: meal.name,
              description: meal.description,
              type: meal.type,
            })),
          },
        },
        include: {
          meals: true,
        },
      });
      return mealPlan;
    });

    res.json(updatedMealPlan);
  } catch (error) {
    console.error(`Failed to update meal plan ${id}:`, error);
    if (error.code === 'P2025') { // Prisma code for record not found
        return res.status(404).json({ message: 'Meal plan not found' });
    }
    res.status(500).json({ error: "Failed to update meal plan" });
  }
};

const deleteMealPlan = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.$transaction(async (tx) => {
      await tx.meal.deleteMany({
        where: { mealPlanId: parseInt(id) },
      });
      await tx.mealPlan.delete({
        where: { id: parseInt(id) },
      });
    });
    res.status(204).send();
  } catch (error) {
    console.error(`Failed to delete meal plan ${id}:`, error);
    if (error.code === 'P2025') { // Prisma code for record not found
        return res.status(404).json({ message: 'Meal plan not found' });
    }
    res.status(500).json({ error: "Failed to delete meal plan" });
  }
};


// --- Assignment Controllers (Placeholders) ---
// The DB schema does not have assignments yet, so these return empty data.
const getAllAssignments = (req, res) => {
  res.json([]);
};

const createAssignment = (req, res) => {
  res.status(201).json({ message: "Assignment feature not implemented" });
};

const deleteAssignment = (req, res) => {
  res.status(204).send();
};

module.exports = {
  getAllMealPlans,
  createMealPlan,
  updateMealPlan,
  deleteMealPlan,
  getAllAssignments,
  createAssignment,
  deleteAssignment,
};
