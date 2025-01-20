import { Component, OnInit,ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { LeaveDetail, TrainingDetail } from '../staff-performance-dashboard';
import { GridComponent, CellClickEvent, CreateFormGroupArgs, NumericFilterCellComponent } from '@progress/kendo-angular-grid';

@Component({
  selector: 'app-establishment-section',
  templateUrl: './establishment-section.component.html',
  styleUrls: ['./establishment-section.component.scss']
})
export class EstablishmentSectionComponent implements OnInit {
  @ViewChild(GridComponent) private grid1!: GridComponent;
  public establishmentSectionForm: FormGroup = new FormGroup({});
  public establishmentLeaveForm: FormGroup = new FormGroup({});
  public establishmentTrainingForm: FormGroup = new FormGroup({});

  constructor() { }

  ngOnInit() {
    this.buildEstablishmentSectionForm();
    this.buildLeaveForm();
    this.buildTrainingForm();
  }
  buildEstablishmentSectionForm(){
    this.establishmentSectionForm = new FormGroup({
      aprraisalfromdate: new FormControl(null, Validators.required),
      aprraisaltodate: new FormControl(null, [Validators.required]),
      employeename: new FormControl(null, [Validators.required]),
      cadre: new FormControl(null, [Validators.required]),
      birthdate: new FormControl(null, [Validators.required]),
      responsiblepersonname: new FormControl(null, [Validators.required]),
      presentpost: new FormControl(null, [Validators.required]),
      appointmentdate: new FormControl(null, [Validators.required]),
      administrativeoffice: new FormControl(null),
      reportingofficername: new FormControl(null, [Validators.required]),
      reportingofficerdesignation: new FormControl(null, [Validators.required]),
      reportingofficerfromate: new FormControl(null,[Validators.required]),
      reportingofficerto: new FormControl(null, [Validators.required]),
      reviewingofficername: new FormControl(null, [Validators.required]),
      reviewingofficerdesignation: new FormControl(null, [Validators.required]),
      reviewingofficerfromate: new FormControl(null, [Validators.required]),
      reviewingofficerto: new FormControl(null, [Validators.required]),
      date: new FormControl(null, [Validators.required]),
      place: new FormControl(null, [Validators.required]),
      signature: new FormControl(null, [Validators.required])
    });
  }

  buildLeaveForm(){
    this.establishmentLeaveForm = new FormGroup({
    id: new FormControl(null, [Validators.required]),
    leavefromdate :new FormControl(null, [Validators.required]),
    leavetodate: new FormControl(null, [Validators.required]),
    leavetype: new FormControl(null, [Validators.required]),
    leaveremark: new FormControl(null, [Validators.required]),
    otherreason: new FormControl(null, [Validators.required]),
    otherreasonfromdate: new FormControl(null, [Validators.required]),
    otherreasontodate: new FormControl(null, [Validators.required]),
    otherreasonleavetype: new FormControl(null, [Validators.required]),
    otherreasonremark: new FormControl(null, [Validators.required])
  });
  }
  buildTrainingForm(){
    this.establishmentTrainingForm = new FormGroup({
      id: new FormControl(null, [Validators.required]),
      trainingfromdate :new FormControl(null, [Validators.required]),
      trainingtodate: new FormControl(null, [Validators.required]),
      traininginstitution: new FormControl(null, [Validators.required]),
      trainingsubject: new FormControl(null, [Validators.required])      
    });
  }
  LeaveData: any = [];

  public createNewLeaveDetail(): LeaveDetail {
    return new LeaveDetail();
  }
  isNewLeaveDetail: boolean = false;
  isEditLeave: boolean = false;
  isUpdateLeave: boolean = false;
  
  addNewLeaveDetail(){
    this.isNewLeaveDetail = true;
    this.establishmentLeaveForm.reset();
  }

  EditHandlerLeave(data){

  }

  saveLeaveData(data, grid1: GridComponent){

  }
  OnDeleteLeaveData(data){

  }

  TrainingData: any = [];
  isNewTrainingDetail: boolean = false;
  isEdittraining: boolean = false;
  isUpdateTraining: boolean = false;
  public createNewTariningDetail(): TrainingDetail{
     return new TrainingDetail();
  }

  addNewTrainingDetail(){
    this.isNewTrainingDetail = true;
    this.establishmentLeaveForm.reset();
  }

  saveTrainingData(data, grid1: GridComponent){

  }
  EditHandlerTraining(data){

  }
  OnDeleteTrainingData(data){

  }
  SubmitAndForwardDetail(){
   
  }
  SaveDraftDetail(){

  }
  onTabSelect(event: any) {
    
    //  on load crop details  
    

   // }
    //this.cropDetailsMapFlage = false;
  }
}
