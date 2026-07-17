const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');

// Set credentials via environment variables:
//   USERNAME=your@email.com PASSWORD=yourpassword npx playwright test
const TEST_USERNAME = process.env.USERNAME || '';
const TEST_PASSWORD = process.env.PASSWORD || '';

test.describe('TFL Photocard - Login Page', () => {

  test('page loads and shows login form', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await expect(page).toHaveURL(/showLogon/);

    // Wait for JS to render the form
    await loginPage.usernameInput.waitFor({ state: 'visible', timeout: 15000 });
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('shows error on invalid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.login('invalid@test.com', 'wrongpassword');

    const error = await loginPage.getErrorMessage();
    expect(error).not.toBeNull();
    expect(error?.trim().length).toBeGreaterThan(0);
  });

  test('username field accepts input', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    const testEmail = 'test@example.com';
    await loginPage.usernameInput.waitFor({ state: 'visible', timeout: 15000 });
    await loginPage.usernameInput.fill(testEmail);
    await expect(loginPage.usernameInput).toHaveValue(testEmail);
  });

  test('password field masks input', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.passwordInput.waitFor({ state: 'visible', timeout: 15000 });
    const inputType = await loginPage.passwordInput.getAttribute('type');
    expect(inputType).toBe('password');
  });

  test('submit with empty fields shows validation', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await loginPage.loginButton.waitFor({ state: 'visible', timeout: 15000 });
    await loginPage.loginButton.waitFor({ state: 'enabled', timeout: 5000 }).catch(() => {});
    await loginPage.loginButton.click({ force: true });
    await page.waitForTimeout(1000);

    // Either stays on login page or shows error
    const isStillOnLogin = page.url().includes('showLogon') ||
      page.url().includes('Logon') ||
      await loginPage.errorMessage.isVisible().catch(() => false);

    expect(isStillOnLogin).toBeTruthy();
  });

  // Only runs when credentials are provided
  test.describe('with valid credentials', () => {
    test.skip(!TEST_USERNAME || !TEST_PASSWORD, 'Set USERNAME and PASSWORD env vars to run');

    test('logs in successfully', async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();

      await loginPage.login(TEST_USERNAME, TEST_PASSWORD);

      const loggedIn = await loginPage.isLoggedIn();
      expect(loggedIn).toBeTruthy();
    });
  });

});
