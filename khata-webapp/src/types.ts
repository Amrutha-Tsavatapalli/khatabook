export interface Customer {
  id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  notes?: string;
  openingBalance: number;
  openingBalanceType: 'credit' | 'debit';
  createdAt: string;
  updatedAt: string;
}

export interface Entry {
  id: string;
  customerId: string;
  type: 'credit' | 'debit';
  amount: number;
  date: string;
  paymentMethod: 'cash' | 'upi' | 'bank_transfer' | 'other';
  bankName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  parentTransactionId?: string;
  isSplit?: boolean;
  splitFromAmount?: number;
}

export interface SplitPerson {
  customerId: string;
  customerName: string;
  amount: string;
  notes?: string;
}

export interface BalanceInfo {
  customerId: string;
  runningBalance: number;
  totalCredit: number;
  totalDebit: number;
  lastTransactionDate?: string;
}
