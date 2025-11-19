import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  imports: [CommonModule, FormsModule],
  templateUrl: './contact.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  formState = signal<'idle' | 'submitting' | 'success' | 'error'>('idle');
  form = {
    name: '',
    email: '',
    message: ''
  };

  async submitForm() {
    this.formState.set('submitting');
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    if (this.form.name && this.form.email && this.form.message) {
      this.formState.set('success');
    } else {
      this.formState.set('error');
    }
  }
}
