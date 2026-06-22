/*!
 * Copyright © 2005-2025 Hyland Software, Inc. and its affiliates. All rights reserved.
 *
 * Alfresco Example Content Application
 *
 * This file is part of the Alfresco Example Content Application.
 * If the software was purchased under a paid Alfresco license, the terms of
 * the paid license agreement will prevail. Otherwise, the software is
 * provided under the following open source license terms:
 *
 * The Alfresco Example Content Application is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Lesser General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * The Alfresco Example Content Application is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Lesser General Public License for more details.
 *
 * You should have received a copy of the GNU Lesser General Public License
 * from Hyland Software. If not, see <http://www.gnu.org/licenses/>.
 */

import { Component, DestroyRef, ElementRef, EventEmitter, inject, OnInit, Output, ViewChild, ViewEncapsulation } from '@angular/core';
import { ContentActionRef } from '@alfresco/adf-extensions';
import { AppExtensionService, AppService, AppSettingsService, ToolbarComponent } from '@alfresco/aca-shared';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  imports: [CommonModule, TranslatePipe, RouterModule, ToolbarComponent],
  selector: 'app-sidenav-header',
  templateUrl: `./sidenav-header.component.html`,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'app-sidenav-header' }
})
export class SidenavHeaderComponent implements OnInit {
  private readonly appService = inject(AppService);
  private readonly appSettings = inject(AppSettingsService);
  private readonly appExtensions = inject(AppExtensionService);
  private readonly destroyRef = inject(DestroyRef);
  
  //readonly mean cannot be change after creation
  // it has not used it on Constructor  (constructor is the old way)
  // constructor(private app: AppService) {}
  
  appName = this.appSettings.appName;
  logoUrl = this.appSettings.appLogoUrl;
  landingPage = this.appSettings.landingPage;
  actions: Array<ContentActionRef> = [];

  @Output()
  toggleNavBar = new EventEmitter();

  @ViewChild('toggleNavbarButton')
  private readonly toggleNavbarButton!: ElementRef<HTMLButtonElement>;

  ngOnInit() {
    this.appExtensions.getHeaderActions().pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((actions) => {
        this.actions = actions;
      });
    this.appService.toggleAppNavBar$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      setTimeout(() => {
        this.toggleNavbarButton.nativeElement.focus();
      });
    });
  }
}

// this.appExtensions.getHeaderActions()
// ask appExtensions service →
// "give me toolbar action buttons"
// → returns Observable (list of actions)

// .pipe(takeUntilDestroyed(this.destroyRef))
// when component is destroyed →
// automatically stop listening →
// prevents memory leak

// this.appService.toggleAppNavBar$
// listen to AppService →
// whenever sidebar is toggled anywhere →
// this Observable fires

// .pipe(takeUntilDestroyed(this.destroyRef))
// same as line 2 →
// component destroyed →
// stop listening automatically


// .subscribe(() => {
//   setTimeout(() => {
//     this.toggleNavbarButton.nativeElement.focus();
//   });
// });
// sidebar toggled →
// wait tiny moment (setTimeout) →
// focus toggle button →
// keyboard users know where they are


// ngOnInit runs on startup
//       ↓
// Step 1 → get toolbar actions → save → show in HTML
//       ↓
// Step 2 → listen for sidebar toggle → focus button