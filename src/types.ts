import { User as FirebaseUser } from 'firebase/auth';

export type Specialty = 
  | 'Pediatrics'
  | 'Internal Medicine'
  | 'Obstetrics and Gynecology'
  | 'Surgery'
  | 'General Outpatient'
  | 'Behavioral Sciences'
  | 'Other';

export interface Template {
  id: string;
  title: string;
  specialty: Specialty;
  subSpecialty: string;
  condition: string;
  symptoms: string[];
  contributor: string;
  lastModified: string;
  summary: string;
  content: string;
  documentation?: string;
  bookmarkCount: number;
  imageUrls?: string[];
}

// Updated the UserProfile role type
export interface UserProfile {
    uid: string;
    fullName: string;
    role: 'Medical Student' | 'Intern' | 'Medical Officer' | 'Resident' | 'Consultant' | 'Other';
    specialty: Specialty | 'N/A';
    otherSpecialty?: string;
    phoneNumber?: string;
}

export type AppUser = FirebaseUser & UserProfile;
