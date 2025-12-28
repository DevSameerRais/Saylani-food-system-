import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  query, 
  where,
  setDoc,
  Timestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { Beneficiary, DistributionCenter, DistributionRecord, User, UserRole, CentreStatus } from '@/types';

// Collection references
const COLLECTIONS = {
  USERS: 'users',
  USER_ROLES: 'user_roles',
  BENEFICIARIES: 'beneficiaries',
  DISTRIBUTION_CENTERS: 'distribution_centers',
  DISTRIBUTION_RECORDS: 'distribution_records',
};

// User functions
export const createUserProfile = async (
  uid: string, 
  email: string, 
  name: string
): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.USERS, uid), {
    email,
    name,
    createdAt: Timestamp.now(),
  });
};

export const getUserProfile = async (uid: string): Promise<User | null> => {
  try {
    const userDoc = await getDoc(doc(db, COLLECTIONS.USERS, uid));
    if (!userDoc.exists()) return null;
    
    const userData = userDoc.data();
    let role: UserRole | null = null;
    
    try {
      role = await getUserRole(uid);
    } catch (roleError) {
      console.warn('Could not fetch user role, using default:', roleError);
    }
    
    return {
      id: uid,
      email: userData.email,
      name: userData.name,
      role: role || 'staff',
    };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
};

export const getUserRole = async (uid: string): Promise<UserRole | null> => {
  const roleDoc = await getDoc(doc(db, COLLECTIONS.USER_ROLES, uid));
  if (!roleDoc.exists()) return null;
  return roleDoc.data().role as UserRole;
};

export const setUserRole = async (uid: string, role: UserRole): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.USER_ROLES, uid), { role });
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  const usersRef = collection(db, COLLECTIONS.USERS);
  const q = query(usersRef, where('email', '==', email));
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) return null;
  
  const userDoc = snapshot.docs[0];
  const userData = userDoc.data();
  const role = await getUserRole(userDoc.id);
  
  return {
    id: userDoc.id,
    email: userData.email,
    name: userData.name,
    role: role || 'staff',
  };
};

// Beneficiary functions
export const getBeneficiaries = async (): Promise<Beneficiary[]> => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.BENEFICIARIES));
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as Beneficiary[];
};

export const getBeneficiaryByCnic = async (cnic: string): Promise<Beneficiary | undefined> => {
  const beneficiariesRef = collection(db, COLLECTIONS.BENEFICIARIES);
  const q = query(beneficiariesRef, where('cnic', '==', cnic));
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) return undefined;
  
  const doc = snapshot.docs[0];
  return {
    id: doc.id,
    ...doc.data(),
  } as Beneficiary;
};

export const addBeneficiary = async (
  beneficiary: Omit<Beneficiary, 'id' | 'status' | 'registeredAt'>
): Promise<Beneficiary> => {
  const newBeneficiary = {
    ...beneficiary,
    status: 'pending' as const,
    registeredAt: new Date().toISOString(),
  };
  
  const docRef = await addDoc(collection(db, COLLECTIONS.BENEFICIARIES), newBeneficiary);
  
  return {
    id: docRef.id,
    ...newBeneficiary,
  };
};

export const updateBeneficiary = async (
  id: string, 
  updates: Partial<Beneficiary>
): Promise<Beneficiary | null> => {
  const docRef = doc(db, COLLECTIONS.BENEFICIARIES, id);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) return null;
  
  await updateDoc(docRef, updates);
  
  return {
    id,
    ...docSnap.data(),
    ...updates,
  } as Beneficiary;
};

export const generateTokenNumber = (): string => {
  const prefix = 'SWT';
  const randomNum = Math.floor(Math.random() * 900000) + 100000;
  return `${prefix}-${randomNum}`;
};

// Distribution Centers - Full CRUD
export const getDistributionCenters = async (): Promise<DistributionCenter[]> => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.DISTRIBUTION_CENTERS));
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as DistributionCenter[];
};

export const addDistributionCenter = async (
  center: Omit<DistributionCenter, 'id'>
): Promise<DistributionCenter> => {
  const docRef = await addDoc(collection(db, COLLECTIONS.DISTRIBUTION_CENTERS), center);
  return {
    id: docRef.id,
    ...center,
  };
};

export const updateDistributionCenter = async (
  id: string,
  updates: Partial<DistributionCenter>
): Promise<DistributionCenter | null> => {
  const docRef = doc(db, COLLECTIONS.DISTRIBUTION_CENTERS, id);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) return null;
  
  await updateDoc(docRef, updates);
  
  return {
    id,
    ...docSnap.data(),
    ...updates,
  } as DistributionCenter;
};

export const deleteDistributionCenter = async (id: string): Promise<boolean> => {
  try {
    await deleteDoc(doc(db, COLLECTIONS.DISTRIBUTION_CENTERS, id));
    return true;
  } catch (error) {
    console.error('Error deleting distribution center:', error);
    return false;
  }
};

export const initializeDistributionCenters = async (): Promise<void> => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.DISTRIBUTION_CENTERS));
  if (snapshot.empty) {
    const defaultCenters: Omit<DistributionCenter, 'id'>[] = [
      { name: 'Saylani Head Office', address: 'A-25, Bahadurabad, Karachi', phone: '+92-21-34131481', timings: '12:00 PM - 2:00 PM', capacity: '5,000+ meals/day', status: 'active' },
      { name: 'Saylani Gulshan Centre', address: 'Block 13-D, Gulshan-e-Iqbal, Karachi', phone: '+92-21-34821234', timings: '12:00 PM - 2:00 PM', capacity: '3,000+ meals/day', status: 'active' },
      { name: 'Saylani North Nazimabad', address: 'Block L, North Nazimabad, Karachi', phone: '+92-21-36721234', timings: '12:00 PM - 2:00 PM', capacity: '2,500+ meals/day', status: 'active' },
    ];
    
    for (const center of defaultCenters) {
      await addDoc(collection(db, COLLECTIONS.DISTRIBUTION_CENTERS), center);
    }
  }
};

// Distribution Records
export const getDistributionRecords = async (): Promise<DistributionRecord[]> => {
  const snapshot = await getDocs(collection(db, COLLECTIONS.DISTRIBUTION_RECORDS));
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  })) as DistributionRecord[];
};

export const addDistributionRecord = async (
  record: Omit<DistributionRecord, 'id' | 'distributedAt'>
): Promise<DistributionRecord> => {
  const newRecord = {
    ...record,
    distributedAt: new Date().toISOString(),
  };
  
  const docRef = await addDoc(collection(db, COLLECTIONS.DISTRIBUTION_RECORDS), newRecord);
  
  return {
    id: docRef.id,
    ...newRecord,
  };
};

export const getTodayDistributionsCount = async (): Promise<number> => {
  const records = await getDistributionRecords();
  const today = new Date().toDateString();
  return records.filter(r => new Date(r.distributedAt).toDateString() === today).length;
};
