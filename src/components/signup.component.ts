import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { View } from '../app.component';

@Component({
  selector: 'app-signup',
  imports: [CommonModule, FormsModule],
  templateUrl: './signup.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignupComponent {
  @Output() signupSuccess = new EventEmitter<void>();
  @Output() viewChanged = new EventEmitter<View>();
  
  name = '';
  email = '';
  password = '';
  confirmPassword = '';

  handleSignup() {
    if (this.name && this.email && this.password && this.password === this.confirmPassword) {
      this.signupSuccess.emit();
    } else {
      // Basic validation feedback
      console.error('Signup form invalid');
    }
  }

  onNavigate(view: View) {
    this.viewChanged.emit(view);
  }
}