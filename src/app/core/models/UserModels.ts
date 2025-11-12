export interface LoginResponse {
    status: number;
    response: string;
    data: LoginData;
}

export interface LoginData {
    id: number;
    last_name: string;
    first_name: string;
    middle_name: string;
    email: string;
    mobile: string;
    role_id: number;
    role_desg: string;
    role_desg_short: string;
    junior_role_id: number;
    profile_pic: string | null;
    logged_in: number;
    salutation_name: string | null;
    usertype: string | null;
    aadhar_no: string | null;
    primary_job_category: number;
    job_category: number;
    level_id: number;
    section_id: number;
    subject_id: number;
    sub_topic_id: number;
    app_name: string | null;
    subject_name_eng: string | null;
    subtopic_name_eng: string | null;
    work_location: WorkLocation[];
    count_location: number;
    office_id?: number;
    office_level?: string;
    session_token?: string;
    // villages_location: VillageLocation[];
}

export interface WorkLocation {
    work_location_id: number;
    work_location_name: string;
    work_location_code: string;
}

export interface VillageLocation {
    taluka_id: number;
    taluka_name: string;
    taluka_code: string;
    circle_id: number;
    circle_name: string;
    circle_code: string;
    village_id: number;
    village_name: string;
    village_code: string;
    min_lat: string;
    max_lat: string;
    min_long: string;
    max_long: string;
}

export class RoleLocationModel {
    role_id: number;
    office_id?: number;
    location_id: number;
    employeeid: number;
}

export interface OfficerParams {
  employeeId?: number;
  role_id?: number;
  workdurationid?: number;
}

export class OutputDialog {
    text: any;
}

export class FromIdModel {
    prevformid: number;
    currentformid: number;
    nextformid: number;
}