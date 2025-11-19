import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-nanobanana',
  imports: [CommonModule],
  templateUrl: './nanobanana.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NanobananaComponent {

}
