import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';


@Component({
  selector: 'lib-my-custom-page-3',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './my-custom-page-3.html',
  styleUrl: './my-custom-page-3.css',
})
export class MyCustomPage3 {

}
