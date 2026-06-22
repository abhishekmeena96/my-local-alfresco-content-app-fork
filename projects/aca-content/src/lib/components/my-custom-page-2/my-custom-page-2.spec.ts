import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyCustomPage2 } from './my-custom-page-2';

describe('MyCustomPage2', () => {
  let component: MyCustomPage2;
  let fixture: ComponentFixture<MyCustomPage2>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyCustomPage2]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyCustomPage2);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
