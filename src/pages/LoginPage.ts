import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  get emailInput() {
    return this.page.getByTestId('email');
  }

  get passwordInput() {
    return this.page.getByTestId('password');
  }

  get submitButton() {
    return this.page.getByTestId('login-submit');
  }

  async open(): Promise<void> {
    await this.navigate('/auth/login');
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }
}
