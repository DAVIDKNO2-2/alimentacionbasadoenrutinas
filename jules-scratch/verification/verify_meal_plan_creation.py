from playwright.sync_api import sync_playwright, Page, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    # 1. Navigate to the app
    page.goto("http://localhost:3087")

    # 2. Click "Nuevo Plan" to open the modal
    page.get_by_role("button", name="Nuevo Plan").click()

    # 3. Fill out the meal plan form
    expect(page.get_by_role("heading", name="Crear Nuevo Plan de Alimentación")).to_be_visible()
    page.get_by_label("Nombre del Plan").fill("Plan de Desintoxicación de 7 Días")
    page.get_by_label("Descripción").fill("Un plan ligero para limpiar el cuerpo.")
    page.get_by_label("Fecha de Inicio").fill("2025-01-01")
    page.get_by_label("Fecha de Fin").fill("2025-01-07")

    # 4. Add a meal
    page.get_by_role("button", name="Añadir Comida").click()
    meal_container = page.locator(".meal").first
    expect(meal_container).to_be_visible()
    meal_container.locator(".meal-name").fill("Jugo Verde")
    meal_container.locator(".meal-type").select_option("desayuno")
    meal_container.locator(".meal-description").fill("Pepino, apio, espinaca, manzana verde.")

    # 5. Add another meal
    page.get_by_role("button", name="Añadir Comida").click()
    second_meal_container = page.locator(".meal").last
    expect(second_meal_container).to_be_visible()
    second_meal_container.locator(".meal-name").fill("Ensalada de Quinoa")
    second_meal_container.locator(".meal-type").select_option("almuerzo")
    second_meal_container.locator(".meal-description").fill("Quinoa con verduras frescas y aderezo de limón.")

    # 6. Save the plan and inspect the response
    with page.expect_response("**/api/meal-plans") as response_info:
        page.get_by_role("button", name="Guardar Plan").click(force=True)

    response = response_info.value
    print(f"Response status: {response.status}")
    response_body = response.json()
    print(f"Response body: {response_body}")

    # 7. Wait for the new plan to appear and take a screenshot
    expect(page.get_by_role("heading", name="Plan de Desintoxicación de 7 Días")).to_be_visible()
    expect(page.get_by_text("2 comida(s)")).to_be_visible()

    page.screenshot(path="jules-scratch/verification/meal_plan_created.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
