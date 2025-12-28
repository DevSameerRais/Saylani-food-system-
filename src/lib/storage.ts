import { Beneficiary, DistributionCenter, DistributionRecord, User } from '@/types';

const STORAGE_KEYS = {
  USERS: 'saylani_users',
  CURRENT_USER: 'saylani_current_user',
  BENEFICIARIES: 'saylani_beneficiaries',
  DISTRIBUTION_CENTERS: 'saylani_centers',
  DISTRIBUTION_RECORDS: 'saylani_distributions',
};

// Initialize default data
const initializeData = () => {
  // Default users
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    const defaultUsers: User[] = [
      { id: '1', email: 'admin@saylani.org', name: 'Admin User', role: 'admin' },
      { id: '2', email: 'staff@saylani.org', name: 'Staff User', role: 'staff' },
    ];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
  }

  // Default distribution centers
  if (!localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_CENTERS)) {
    const defaultCenters: DistributionCenter[] = [
      { id: '1', name: 'Gulshan Center', address: 'Block 5, Gulshan-e-Iqbal, Karachi', phone: '+92-21-34821234', timings: '12:00 PM - 2:00 PM', capacity: '2,500+ meals/day', status: 'active' },
      { id: '2', name: 'Korangi Center', address: 'Sector 31-G, Korangi, Karachi', phone: '+92-21-35121234', timings: '12:00 PM - 2:00 PM', capacity: '3,000+ meals/day', status: 'active' },
      { id: '3', name: 'Nazimabad Center', address: 'Block 3, Nazimabad, Karachi', phone: '+92-21-36721234', timings: '12:00 PM - 2:00 PM', capacity: '2,000+ meals/day', status: 'active' },
    ];
    localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_CENTERS, JSON.stringify(defaultCenters));
  }

  if (!localStorage.getItem(STORAGE_KEYS.BENEFICIARIES)) {
    localStorage.setItem(STORAGE_KEYS.BENEFICIARIES, JSON.stringify([]));
  }

  if (!localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_RECORDS)) {
    localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_RECORDS, JSON.stringify([]));
  }
};

initializeData();

// Auth functions
export const authenticateUser = (email: string, password: string): User | null => {
  const users: User[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
  // Simple password check (in real app, use proper hashing)
  if (password === 'saylani123') {
    const user = users.find(u => u.email === email);
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
      return user;
    }
  }
  return null;
};

export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

export const logoutUser = () => {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

// Beneficiary functions
export const getBeneficiaries = (): Beneficiary[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.BENEFICIARIES) || '[]');
};

export const getBeneficiaryByCnic = (cnic: string): Beneficiary | undefined => {
  const beneficiaries = getBeneficiaries();
  return beneficiaries.find(b => b.cnic === cnic);
};

export const addBeneficiary = (beneficiary: Omit<Beneficiary, 'id' | 'status' | 'registeredAt'>): Beneficiary => {
  const beneficiaries = getBeneficiaries();
  const newBeneficiary: Beneficiary = {
    ...beneficiary,
    id: crypto.randomUUID(),
    status: 'pending',
    registeredAt: new Date().toISOString(),
  };
  beneficiaries.push(newBeneficiary);
  localStorage.setItem(STORAGE_KEYS.BENEFICIARIES, JSON.stringify(beneficiaries));
  return newBeneficiary;
};

export const updateBeneficiary = (id: string, updates: Partial<Beneficiary>): Beneficiary | null => {
  const beneficiaries = getBeneficiaries();
  const index = beneficiaries.findIndex(b => b.id === id);
  if (index === -1) return null;
  
  beneficiaries[index] = { ...beneficiaries[index], ...updates };
  localStorage.setItem(STORAGE_KEYS.BENEFICIARIES, JSON.stringify(beneficiaries));
  return beneficiaries[index];
};

export const generateTokenNumber = (): string => {
  const prefix = 'SWT';
  const randomNum = Math.floor(Math.random() * 900000) + 100000;
  return `${prefix}-${randomNum}`;
};

// Distribution Centers
export const getDistributionCenters = (): DistributionCenter[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_CENTERS) || '[]');
};

// Distribution Records
export const getDistributionRecords = (): DistributionRecord[] => {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.DISTRIBUTION_RECORDS) || '[]');
};

export const addDistributionRecord = (record: Omit<DistributionRecord, 'id' | 'distributedAt'>): DistributionRecord => {
  const records = getDistributionRecords();
  const newRecord: DistributionRecord = {
    ...record,
    id: crypto.randomUUID(),
    distributedAt: new Date().toISOString(),
  };
  records.push(newRecord);
  localStorage.setItem(STORAGE_KEYS.DISTRIBUTION_RECORDS, JSON.stringify(records));
  return newRecord;
};

export const getTodayDistributionsCount = (): number => {
  const records = getDistributionRecords();
  const today = new Date().toDateString();
  return records.filter(r => new Date(r.distributedAt).toDateString() === today).length;
};
