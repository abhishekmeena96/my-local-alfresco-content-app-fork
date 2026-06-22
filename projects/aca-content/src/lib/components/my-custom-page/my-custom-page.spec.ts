import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyCustomPage } from './my-custom-page';

describe('MyCustomPage', () => {
  let component: MyCustomPage;
  let fixture: ComponentFixture<MyCustomPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyCustomPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyCustomPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
