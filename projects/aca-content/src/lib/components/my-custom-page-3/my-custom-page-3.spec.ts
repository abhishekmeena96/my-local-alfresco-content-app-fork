import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyCustomPage3 } from './my-custom-page-3';

describe('MyCustomPage3', () => {
  let component: MyCustomPage3;
  let fixture: ComponentFixture<MyCustomPage3>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyCustomPage3]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyCustomPage3);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
