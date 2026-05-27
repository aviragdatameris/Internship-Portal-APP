export interface PublicEmployerProfile {
  _id?: string;
  fullName?: string;
  companyName?: string;
  industry?: string;
  companyLogoUrl?: string;
}

export interface Internship {
  _id: string;
  title: string;
  description: string;
  location: string;
  duration: string;
  deadline: string;
  category?: string;
  employerId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  employer?: PublicEmployerProfile;
}
