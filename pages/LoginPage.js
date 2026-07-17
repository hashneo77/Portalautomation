// Page Object Model for TFL Photocard Login Page
class LoginPage {
  constructor(page) {
    this.page = page;
    this.url = '/tfl/showLogon.do';

    // Cookie consent overlay
    this.cookieOverlay = page.locator('#cb-cookieoverlay');
    this.acceptEssentialCookiesBtn = page.locator('button:has-text("Accept only essential cookies")');

    // Login form — Aurelia SPA, inputs are plain text/password types
    this.usernameInput = page.locator('input[type="text"], input[type="email"]').first();
    this.passwordInput = page.locator('input[type="password"]').first();
    this.loginButton = page.locator('button#btn-submit');
    this.errorMessage = page.locator('div:has-text("Can\'t sign in"), [class*="error"], [class*="alert"], .ui.message').first();
    this.forgotPasswordLink = page.locator('a:has-text("Forgot"), a:has-text("Reset"), a:has-text("forgotten")').first();
  }

  async goto() {
    await this.page.goto(this.url);
    await this.page.waitForLoadState('networkidle');
    await this.dismissCookieBanner();
  }

  async dismissCookieBanner() {
    try {
      await this.acceptEssentialCookiesBtn.waitFor({ state: 'visible', timeout: 5000 });
      await this.acceptEssentialCookiesBtn.click();
      // Reload so the page starts fresh without the cookie overlay
      await this.page.reload();
      await this.page.waitForLoadState('networkidle');
    } catch {
      // Cookie banner didn't appear or already accepted — force-remove overlay via JS
      await this.page.evaluate(() => {
        const overlay = document.getElementById('cb-cookieoverlay');
        if (overlay) overlay.remove();
      });
    }
  }

  async login(username, password) {
    await this.usernameInput.waitFor({ state: 'visible', timeout: 15000 });
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    // Remove cookie overlay if it re-appeared before clicking
    await this.page.evaluate(() => {
      const overlay = document.getElementById('cb-cookieoverlay');
      if (overlay) overlay.remove();
    });
    await this.loginButton.click();
    // Wait for navigation away from the login page (up to 30s)
    await this.page.waitForURL(url => !url.toString().includes('showLogon'), { timeout: 30000 })
      .catch(() => {}); // If no redirect, stay and let isLoggedIn() detect it
  }

  async getErrorMessage() {
    try {
      await this.errorMessage.waitFor({ state: 'visible', timeout: 5000 });
      return await this.errorMessage.textContent();
    } catch {
      return null;
    }
  }

  async isLoggedIn() {
    return !this.page.url().includes('showLogon');
  }
}

module.exports = { LoginPage };
