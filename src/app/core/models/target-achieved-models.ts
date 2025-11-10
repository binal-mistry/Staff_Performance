
export class TargetAndAchievedModel {
    check?: number | null;
    workdurationid?: number | null;
    employeeid: string;
    userid: number;
    TaskDetailsData!: TargetAchievedDetails[];
    HorticultureData!: TargetAchievedDetails[];
    SoilConservationData!: TargetAchievedDetails[];
    SoulData!: TargetAchievedDetails[];
    AgriculturalData!: TargetAchievedDetails[];
    TargetAchievedOtherDetails!: TargetAchievedOtherDetails[];
}

export class TargetAndAchievedData {
    TargetAchievedData: TargetAndAchievedDataModel;
}

export class TargetAndAchievedDataModel {
    TaskDetailsData: TargetAchievedDetails[];
    HorticultureData: TargetAchievedDetails[];
    SoilConservationData: TargetAchievedDetails[];
    SoulData: TargetAchievedDetails[];
    AgriculturalData: TargetAchievedDetails[];
    TargetAchievedOtherDetails: TargetAchievedOtherDetails;
}

export class TargetAchievedDetails {
    MasterId?: number;
    SrNo: string;
    Description?: string;
    SectionId?: number;
    IsCompulsory?: boolean;
    Marks?: number;
    DescriptionLocal?: string;
    Sequence?: number;
    EmployeeId?: number;
    TaskId?: number;
    ApplicableOrNot?: boolean;
    Target?: number;
    Achieved?: number;
    ReportingOfficerGrade?: string;
    ReviewingOfficerGrade?: string;
    WorkDurationId?: number;
}

export class TargetAchievedOtherDetails {
    ReportingInnovativeAvg: number | null;
    ReviewingInnovativeAvg: number | null;
    ReportingQualityAvg: number | null;
    ReviewingQualityAvg: number | null;
    TotalReportingGrade: number | null;
    TotalReviewingGrade: number | null;
    TotalReportingGrade_80: number | null;
    TotalReviewingGrade_80: number | null;
    Date: string | null;
    Place: string | null;
    Signature: string | null;
}
