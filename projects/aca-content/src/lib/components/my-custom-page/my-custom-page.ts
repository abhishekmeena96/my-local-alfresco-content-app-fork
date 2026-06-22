import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'lib-my-custom-page',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './my-custom-page.html',
  styleUrl: './my-custom-page.css',
})
export class MyCustomPage {

}
