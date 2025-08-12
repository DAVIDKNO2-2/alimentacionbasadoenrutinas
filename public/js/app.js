document.addEventListener('DOMContentLoaded', () => {
  const API_BASE_URL = '/api';

  // --- DOM Elements ---
  const plansContainer = document.querySelector('#plans');
  const assignmentsContainer = document.querySelector('#assignments');
  const tabs = document.querySelectorAll('.tab-link');

  // Modals
  const planModal = document.getElementById('plan-modal');
  const assignModal = document.getElementById('assign-modal');
  const closeButtons = document.querySelectorAll('.close-btn');

  // Forms
  const planForm = document.getElementById('plan-form');
  const assignForm = document.getElementById('assign-form');

  // Buttons
  const newPlanBtn = document.getElementById('new-plan-btn');
  const assignPlanBtn = document.getElementById('assign-plan-btn');
  const addMealBtn = document.getElementById('add-meal-btn');

  let currentMealPlans = [];

  // --- API Functions ---
  const api = {
    getMealPlans: () => fetch(`${API_BASE_URL}/meal-plans`).then(res => res.json()),
    getAssignments: () => fetch(`${API_BASE_URL}/assignments`).then(res => res.json()),
    createMealPlan: (data) => fetch(`${API_BASE_URL}/meal-plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json()),
    updateMealPlan: (id, data) => fetch(`${API_BASE_URL}/meal-plans/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then(res => res.json()),
    deleteMealPlan: (id) => fetch(`${API_BASE_URL}/meal-plans/${id}`, { method: 'DELETE' }),
    createAssignment: (data) => fetch(`${API_BASE_URL}/assignments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    }).then(res => res.json()),
    deleteAssignment: (id) => fetch(`${API_BASE_URL}/assignments/${id}`, { method: 'DELETE' }),
  };

  // --- Render Functions ---
  const renderMealPlans = (plans) => {
    plansContainer.innerHTML = '';
    if (plans.length === 0) {
      plansContainer.innerHTML = `<div class="empty-state"><h3>No hay planes creados</h3><p>Comienza creando tu primer plan de alimentación.</p></div>`;
      return;
    }
    const grid = document.createElement('div');
    grid.className = 'card-grid';
    plans.forEach(plan => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-header">
          <div>
            <h3 class="card-title">${plan.name}</h3>
            <p class="card-description">${plan.meals.length} comida(s)</p>
          </div>
          <div class="card-actions">
            <button class="edit-btn" data-id="${plan.id}">Editar</button>
            <button class="delete-btn" data-id="${plan.id}">Eliminar</button>
          </div>
        </div>
        <div class="card-content">
          ${plan.description ? `<p>${plan.description}</p>` : ''}
          <p><strong>Inicio:</strong> ${new Date(plan.startDate).toLocaleDateString()} | <strong>Fin:</strong> ${new Date(plan.endDate).toLocaleDateString()}</p>
        </div>
        <div class="card-footer">
          Creado el ${new Date(plan.createdAt).toLocaleDateString()}
        </div>
      `;
      grid.appendChild(card);
    });
    plansContainer.appendChild(grid);
  };

  const renderAssignments = (assignments) => {
    assignmentsContainer.innerHTML = '';
     if (assignments.length === 0) {
      assignmentsContainer.innerHTML = `<div class="empty-state"><h3>No hay asignaciones</h3><p>Los planes asignados aparecerán aquí.</p></div>`;
      return;
    }
    assignments.forEach(assignment => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="card-header">
            <div>
                <h3 class="card-title">${assignment.mealPlan.name}</h3>
                <p class="card-description">Asignado a: ${assignment.userId}</p>
            </div>
            <div class="card-actions">
                <button class="delete-assign-btn" data-id="${assignment.id}">Eliminar</button>
            </div>
        </div>
        <div class="card-footer">
          Asignado el ${new Date(assignment.assignedAt).toLocaleDateString()}
        </div>
      `;
      assignmentsContainer.appendChild(card);
    });
  };

  const loadData = async () => {
    const [plans, assignments] = await Promise.all([api.getMealPlans(), api.getAssignments()]);
    currentMealPlans = plans;
    renderMealPlans(plans);
    renderAssignments(assignments);
    populateAssignModalPlans(plans);
  };

  // --- Modal & Form Handling ---
  const openModal = (modal) => modal.style.display = 'block';
  const closeModal = (modal) => modal.style.display = 'none';

  const resetPlanForm = () => {
    planForm.reset();
    document.getElementById('plan-id').value = '';
    document.getElementById('modal-title').textContent = 'Crear Nuevo Plan de Alimentación';
    document.getElementById('meals-container').innerHTML = '';
    addMealField();
  };

  const addMealField = (meal = { name: '', type: 'desayuno', description: ''}) => {
    const container = document.getElementById('meals-container');
    const mealDiv = document.createElement('div');
    mealDiv.className = 'meal';
    mealDiv.innerHTML = `
      <div class="meal-header" style="display:flex; justify-content:space-between; align-items:center;">
        <h4>Comida</h4>
        <button type="button" class="remove-meal-btn">Eliminar</button>
      </div>
      <div class="form-group">
        <label>Nombre de la Comida</label>
        <input type="text" class="meal-name" value="${meal.name}" required>
      </div>
      <div class="form-group">
        <label>Tipo</label>
        <select class="meal-type">
          <option value="desayuno" ${meal.type === 'desayuno' ? 'selected' : ''}>Desayuno</option>
          <option value="almuerzo" ${meal.type === 'almuerzo' ? 'selected' : ''}>Almuerzo</option>
          <option value="comida" ${meal.type === 'comida' ? 'selected' : ''}>Comida</option>
          <option value="snack" ${meal.type === 'snack' ? 'selected' : ''}>Snack</option>
        </select>
      </div>
      <div class="form-group">
        <label>Descripción</label>
        <textarea class="meal-description">${meal.description || ''}</textarea>
      </div>
    `;
    container.appendChild(mealDiv);
  };

  const populateAssignModalPlans = (plans) => {
    const select = document.getElementById('assign-plan-select');
    select.innerHTML = '<option value="">Selecciona un plan...</option>';
    plans.forEach(p => {
        const option = document.createElement('option');
        option.value = p.id;
        option.textContent = p.name;
        select.appendChild(option);
    });
  };

  // --- Event Listeners ---
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      document.getElementById(tab.dataset.tab).classList.add('active');
    });
  });

  newPlanBtn.addEventListener('click', () => {
    resetPlanForm();
    openModal(planModal);
  });

  assignPlanBtn.addEventListener('click', () => {
    assignForm.reset();
    openModal(assignModal);
  });

  closeButtons.forEach(btn => btn.addEventListener('click', () => {
    closeModal(planModal);
    closeModal(assignModal);
  }));

  window.addEventListener('click', (e) => {
    if (e.target === planModal) closeModal(planModal);
    if (e.target === assignModal) closeModal(assignModal);
  });

  addMealBtn.addEventListener('click', () => addMealField());

  document.getElementById('meals-container').addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-meal-btn')) {
      e.target.closest('.meal').remove();
    }
  });

  planForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('plan-id').value;
    const meals = [...document.querySelectorAll('#meals-container .meal')].map(el => ({
      name: el.querySelector('.meal-name').value,
      type: el.querySelector('.meal-type').value,
      description: el.querySelector('.meal-description').value,
    })).filter(meal => meal.name.trim() !== '');

    const data = {
      name: document.getElementById('plan-name').value,
      description: document.getElementById('plan-description').value,
      startDate: document.getElementById('plan-start-date').value,
      endDate: document.getElementById('plan-end-date').value,
      meals,
    };

    if (id) {
      await api.updateMealPlan(id, data);
    } else {
      await api.createMealPlan(data);
    }

    closeModal(planModal);
    loadData();
  });

  plansContainer.addEventListener('click', async (e) => {
    const target = e.target;
    if (target.classList.contains('delete-btn')) {
        const id = target.dataset.id;
        if(confirm('¿Estás seguro de que quieres eliminar este plan?')) {
            await api.deleteMealPlan(id);
            loadData();
        }
    }
    if (target.classList.contains('edit-btn')) {
        const id = parseInt(target.dataset.id, 10);
        const plan = currentMealPlans.find(p => p.id === id);
        if (plan) {
            resetPlanForm();
            document.getElementById('modal-title').textContent = 'Editar Plan de Alimentación';
            document.getElementById('plan-id').value = plan.id;
            document.getElementById('plan-name').value = plan.name;
            document.getElementById('plan-description').value = plan.description;
            document.getElementById('plan-start-date').value = new Date(plan.startDate).toISOString().split('T')[0];
            document.getElementById('plan-end-date').value = new Date(plan.endDate).toISOString().split('T')[0];
            document.getElementById('meals-container').innerHTML = '';
            plan.meals.forEach(meal => addMealField(meal));
            openModal(planModal);
        }
    }
  });

  assignForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        mealPlanId: document.getElementById('assign-plan-select').value,
        userId: document.getElementById('assign-user-id').value,
    };
    const result = await api.createAssignment(data);
    if(result.id) {
        closeModal(assignModal);
        loadData();
    } else {
        alert(result.message || 'Error al asignar el plan.');
    }
  });

  assignmentsContainer.addEventListener('click', async (e) => {
    if (e.target.classList.contains('delete-assign-btn')) {
        const id = e.target.dataset.id;
        if(confirm('¿Estás seguro de que quieres eliminar esta asignación?')) {
            await api.deleteAssignment(id);
            loadData();
        }
    }
  });


  // --- Initial Load ---
  loadData();
});
