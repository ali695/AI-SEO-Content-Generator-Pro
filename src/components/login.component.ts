
import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { View } from '../app.component';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  @Output() loginSuccess = new EventEmitter<void>();
  @Output() viewChanged = new EventEmitter<View>();
  
  email = '';
  password = '';

  handleLogin() {
    // In a real application, you would validate credentials here.
    // For this simulation, we'll just emit the success event.
    if (this.email && this.password) {
      this.loginSuccess.emit();
    }
  }

  onNavigate(view: View) {
    this.viewChanged.emit(view);
  }
}
