
import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';
import { View } from '../app.component';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FooterComponent {
  @Output() viewChanged = new EventEmitter<View>();

  onNavigate(view: View) {
    this.viewChanged.emit(view);
  }
}