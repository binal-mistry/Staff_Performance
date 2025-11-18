import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StaffApprovalReportComponent } from './staff-approval-report.component';

describe('StaffApprovalReportComponent', () => {
  let component: StaffApprovalReportComponent;
  let fixture: ComponentFixture<StaffApprovalReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ StaffApprovalReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StaffApprovalReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
