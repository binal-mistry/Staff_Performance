import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NinetyDaysCrComponent } from './ninety-days-cr.component';

describe('NinetyDaysCrComponent', () => {
  let component: NinetyDaysCrComponent;
  let fixture: ComponentFixture<NinetyDaysCrComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NinetyDaysCrComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NinetyDaysCrComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
