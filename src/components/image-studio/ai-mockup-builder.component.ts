import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ai-mockup-builder',
  imports: [CommonModule],
  templateUrl: './ai-mockup-builder.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiMockupBuilderComponent {

}
