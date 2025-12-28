export type UserRole = 'admin' | 'staff';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export type IncomeLevel = 'low' | 'very_low' | 'middle';
export type BeneficiaryStatus = 'pending' | 'approved' | 'rejected' | 'active' | 'inactive';

export interface Beneficiary {
  id: string;
  cnic: string;
  name: string;
  phone: string;
  address: string;
  familyMembers: number;
  incomeLevel: IncomeLevel;
  status: BeneficiaryStatus;
  registeredAt: string;
  tokenNumber?: string;
  pickupDate?: string;
  pickupTime?: string;
  distributionCenter?: string;
}

export type CentreStatus = 'active' | 'maintenance' | 'inactive';

export interface DistributionCenter {
  id: string;
  name: string;
  address: string;
  phone: string;
  timings: string;
  capacity: string;
  status: CentreStatus;
}

export interface DistributionRecord {
  id: string;
  beneficiaryId: string;
  beneficiaryCnic: string;
  beneficiaryName: string;
  distributedAt: string;
  distributionCenter: string;
  tokenNumber: string;
}
