import { Customer, Entry, BalanceInfo } from './types';

export const calculateCustomerBalance = (customer: Customer, entries: Entry[]): BalanceInfo => {
  let totalCredit = customer.openingBalanceType === 'credit' ? customer.openingBalance : 0;
  let totalDebit = customer.openingBalanceType === 'debit' ? customer.openingBalance : 0;
  let lastTransactionDate: string | undefined;

  entries.forEach(entry => {
    if (entry.type === 'credit') {
      totalCredit += entry.amount;
    } else {
      totalDebit += entry.amount;
    }
    
    if (!lastTransactionDate || entry.date > lastTransactionDate) {
      lastTransactionDate = entry.date;
    }
  });

  const runningBalance = totalCredit - totalDebit;

  return {
    customerId: customer.id,
    runningBalance,
    totalCredit,
    totalDebit,
    lastTransactionDate,
  };
};

export const calculateAllBalances = (customers: Customer[], allEntries: Entry[]): Map<string, BalanceInfo> => {
  const balances = new Map<string, BalanceInfo>();
  
  customers.forEach(customer => {
    const customerEntries = allEntries.filter(e => e.customerId === customer.id);
    const balance = calculateCustomerBalance(customer, customerEntries);
    balances.set(customer.id, balance);
  });

  return balances;
};

export const getTotalReceivables = (balances: Map<string, BalanceInfo>): number => {
  let total = 0;
  balances.forEach(balance => {
    if (balance.runningBalance > 0) {
      total += balance.runningBalance;
    }
  });
  return total;
};

export const getTotalPayables = (balances: Map<string, BalanceInfo>): number => {
  let total = 0;
  balances.forEach(balance => {
    if (balance.runningBalance < 0) {
      total += Math.abs(balance.runningBalance);
    }
  });
  return total;
};

export const getNetBalance = (balances: Map<string, BalanceInfo>): number => {
  let total = 0;
  balances.forEach(balance => {
    total += balance.runningBalance;
  });
  return total;
};
