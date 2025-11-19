
import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  isLoggedIn = signal<boolean>(false);

  constructor() {
    // Check for a stored login state
    const storedState = localStorage.getItem('isLoggedIn');
    if (storedState === 'true') {
      this.isLoggedIn.set(true);
    }
  }

  login() {
    this.isLoggedIn.set(true);
    localStorage.setItem('isLoggedIn', 'true');
  }

  logout() {
    this.isLoggedIn.set(false);
    localStorage.removeItem('isLoggedIn');
  }
}
