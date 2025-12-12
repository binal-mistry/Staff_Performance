import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppraisalReportNewComponent } from './appraisal-report-new.component';

describe('AppraisalReportNewComponent', () => {
  let component: AppraisalReportNewComponent;
  let fixture: ComponentFixture<AppraisalReportNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AppraisalReportNewComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppraisalReportNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
