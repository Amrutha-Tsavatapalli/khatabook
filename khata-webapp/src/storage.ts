import { Customer, Entry } from './types';

const CUSTOMERS_KEY = 'khata_customers';
const ENTRIES_KEY = 'khata_entries';

export const storage = {
  // Customers
  getCustomers(): Customer[] {
    const data = localStorage.getItem(CUSTOMERS_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveCustomers(customers: Customer[]): void {
    localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
  },

  addCustomer(customer: Customer): void {
    const customers = this.getCustomers();
    customers.push(customer);
    this.saveCustomers(customers);
  },

  updateCustomer(id: string, updates: Partial<Customer>): void {
    const customers = this.getCustomers();
    const index = customers.findIndex(c => c.id === id);
    if (index !== -1) {
      customers[index] = { ...customers[index], ...updates, updatedAt: new Date().toISOString() };
      this.saveCustomers(customers);
    }
  },

  deleteCustomer(id: string): void {
    const customers = this.getCustomers();
    const filtered = customers.filter(c => c.id !== id);
    this.saveCustomers(filtered);
    
    // Delete all entries for this customer
    const entries = this.getEntries();
    const filteredEntries = entries.filter(e => e.customerId !== id);
    this.saveEntries(filteredEntries);
  },

  // Entries
  getEntries(): Entry[] {
    const data = localStorage.getItem(ENTRIES_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveEntries(entries: Entry[]): void {
    localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
  },

  addEntry(entry: Entry): void {
    const entries = this.getEntries();
    entries.push(entry);
    this.saveEntries(entries);
  },

  updateEntry(id: string, updates: Partial<Entry>): void {
    const entries = this.getEntries();
    const index = entries.findIndex(e => e.id === id);
    if (index !== -1) {
      entries[index] = { ...entries[index], ...updates, updatedAt: new Date().toISOString() };
      this.saveEntries(entries);
    }
  },

  deleteEntry(id: string): void {
    const entries = this.getEntries();
    const filtered = entries.filter(e => e.id !== id);
    this.saveEntries(filtered);
  },

  getCustomerEntries(customerId: string): Entry[] {
    const entries = this.getEntries();
    return entries.filter(e => e.customerId === customerId);
  }
};
