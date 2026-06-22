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

import { Component, DestroyRef, inject, Input, OnInit, ViewEncapsulation } from '@angular/core';
import { DynamicExtensionComponent, NavBarGroupRef, NavBarLinkRef } from '@alfresco/adf-extensions';
import { Store } from '@ngrx/store';
import { AppStore, getSideNavState } from '@alfresco/aca-shared/store';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { AppExtensionService, AppService, NavigationHistoryService } from '@alfresco/aca-shared';
import { SidenavLayoutComponent } from '@alfresco/adf-core';
import { CommonModule } from '@angular/common';
import { SidenavHeaderComponent } from './components/sidenav-header.component';
import { MatListModule } from '@angular/material/list';
import { ExpandMenuComponent } from './components/expand-menu.component';
import { NavigationEnd } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  imports: [CommonModule, SidenavHeaderComponent, MatListModule, ExpandMenuComponent, DynamicExtensionComponent, TranslatePipe],
  selector: 'app-sidenav',
  templateUrl: './sidenav.component.html',
  styleUrls: ['./sidenav.component.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'app-sidenav' }
})
export class SidenavComponent implements OnInit {
  private readonly store = inject<Store<AppStore>>(Store);
  private readonly extensions = inject(AppExtensionService);
  private readonly appService = inject(AppService);
  private readonly navigationHistoryService = inject(NavigationHistoryService);

  @Input()
  data: {
    layout?: SidenavLayoutComponent;
    mode?: 'collapsed' | 'expanded';
  } = {};

  groups: Array<NavBarGroupRef> = [];

  private readonly destroyRef = inject(DestroyRef);

  ngOnInit() {
    this.store
      .select(getSideNavState)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.groups = this.extensions.getApplicationNavigation(this.extensions.navbar);
      });

    this.appService.setAppNavbarMode(this.data.mode);
    this.appService.toggleAppNavBar$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.toggleNavBar());
    this.data.layout.expanded.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.setNavBarMode());
    this.navigationHistoryService
      .listenToRouteChanges()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event: NavigationEnd) => {
        this.navigationHistoryService.setHistory(event);
      });
  }

  trackByGroupId(_: number, obj: NavBarGroupRef): string {
    return obj.id;
  }

  trackByLinkId(_: number, obj: NavBarLinkRef): string {
    return obj.id;
  }

  toggleClick() {
    this.toggleNavBar();
  }

  private setNavBarMode() {
    this.appService.setAppNavbarMode(this.data.layout.isMenuMinimized || this.data.layout.isHeaderInside ? 'collapsed' : 'expanded');
  }

  private toggleNavBar() {
    this.data.layout.toggleMenu();
    this.setNavBarMode();
  }
}




// ViewEncapsulation:
// controls how CSS works in component

// ViewEncapsulation.None
// → CSS is GLOBAL
// → affects whole app

// ViewEncapsulation.Emulated (default)
// → CSS is SCOPED
// → only affects this component



// DestroyRef:
// Angular feature
// when component is destroyed (closed/navigated away)
// → automatically stops all subscriptions
// → prevents memory leaks
// Component Created
//        ↓
// Subscribe to Store
//        ↓
// Store emits 100 values
//        ↓
// Store emits 1000 values
//        ↓
// User navigates another page
//        ↓
// Component Destroyed
//        ↓
// Subscription Unsubscribed





// like:
// you leave a room
// → lights turn off automatically


// DynamicExtensionComponent:
// NOT an interface — it is a COMPONENT
// used in HTML template:
// <adf-dynamic-component [id]="item.component" />
// → loads custom component by ID
// → used for search navbar item


// Summary:
// DynamicExtensionComponent → ADF component (loads custom components)
// NavBarGroupRef            → interface (defines group shape)
// NavBarLinkRef             → interface (defines item shape)




// Store from NgRx:
// Store = central storage of app state
//       = like a database in browser memory

// example:
// Store holds:
// → is sidebar open or closed?
// → who is logged in?
// → what is selected?
// → current page?

// Simple analogy:
// Store = whiteboard in office
//       → everyone can read it
//       → everyone can update it
//       → always has latest info

// AppStore:
// interface that defines SHAPE of the store
// → what data is inside store

// example:
// AppStore = {
//   navigation: { ... },
//   user: { ... },
//   sideNav: { ... }  ← sidebar state lives here
// }

// getSideNavState:
// selector = a function that READS from store
// → specifically reads sidebar state

// getSideNavState reads:
// → is sidebar expanded or collapsed?
// → when state changes → notify SidenavComponent
// → SidenavComponent reloads groups[]

// Simple flow:
// Store has sideNav state
//         ↓
// getSideNavState reads it
//         ↓
// SidenavComponent reacts
//         ↓
// reloads sidebar items

// Why reload when state changes?
// example:
// user logs in  → permissions change
//               → some items should show/hide
//               → store updates
//               → getSideNavState fires
//               → groups[] reloaded
//               → sidebar updates
