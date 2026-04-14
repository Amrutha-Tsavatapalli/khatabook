import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { storage } from '../storage';
import { calculateCustomerBalance } from '../balance';
import { Customer, Entry } from '../types';
import './CustomerLedger.css';

export default function CustomerLedger() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [balance, setBalance] = useState(0);

  const loadData = () => {
    if (!id) return;
    
    const customers = storage.getCustomers();
    const foundCustomer = customers.find(c => c.id === id);
    
    if (!foundCustomer) {
      navigate('/');
      return;
    }

    const customerEntries = storage.getCustomerEntries(id);
    const sortedEntries = customerEntries.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    setCustomer(foundCustomer);
    setEntries(sortedEntries);
    
    const balanceInfo = calculateCustomerBalance(foundCustomer, customerEntries);
    setBalance(balanceInfo.runningBalance);
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleDeleteEntry = (entry: Entry) => {
    if (window.confirm('Are you sure you want to delete this entry?')) {
      storage.deleteEntry(entry.id);
      loadData();
    }
  };

  const formatCurrency = (amount: number) => {
    return `₹ ${amount.toLocaleString('en-IN')}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateRunningBalance = (index: number): number => {
    if (!customer) return 0;
    
    let runningBalance = customer.openingBalanceType === 'credit' 
      ? customer.openingBalance 
      : -customer.openingBalance;
    
    for (let i = entries.length - 1; i >= index; i--) {
      const entry = entries[i];
      if (entry.type === 'credit') {
        runningBalance += entry.amount;
      } else {
        runningBalance -= entry.amount;
      }
    }
    
    return runningBalance;
  };

  if (!customer) {
    return <div>Loading...</div>;
  }

  return (
    <div className="page-container">
      <div className="app-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ←
        </button>
        <h1 className="app-title">Customer Ledger</h1>
      </div>

      <div className="ledger-header">
        <div className="customer-details">
          <h2 className="customer-name">{customer.name}</h2>
          <p className="customer-phone">📱 {customer.phoneNumber}</p>
        </div>
        <div className="balance-display">
          <div className={`balance-amount ${balance > 0 ? 'positive' : balance < 0 ? 'negative' : ''}`}>
            {formatCurrency(Math.abs(balance))} {balance > 0 ? '↑' : balance < 0 ? '↓' : ''}
          </div>
          <div className="balance-label">
            {balance > 0 ? 'You will get' : balance < 0 ? 'You will give' : 'Settled'}
          </div>
        </div>
      </div>

      <div className="ledger-content">
        <div className="section-header">
          <h3>Transactions</h3>
        </div>

        <div className="entries-list">
          {entries.length === 0 ? (
            <div className="empty-state">
              <p className="empty-text">No transactions yet</p>
              <p className="empty-subtext">Tap + to add a transaction</p>
            </div>
          ) : (
            entries.map((entry, index) => {
              const isCredit = entry.type === 'credit';
              const runningBalance = calculateRunningBalance(index);

              return (
                <div key={entry.id} className="entry-card">
                  <div className="entry-header">
                    <div className="entry-info">
                      <div className="entry-date">{formatDate(entry.date)}</div>
                      <div className={`entry-type ${isCredit ? 'credit' : 'debit'}`}>
                        {isCredit ? 'You gave (Credit ↑)' : 'You received (Debit ↓)'}
                      </div>
                      {entry.isSplit && entry.splitFromAmount && (
                        <div className="entry-split-indicator">
                          🔀 Split from ₹{entry.splitFromAmount.toLocaleString('en-IN')} transaction
                        </div>
                      )}
                      <div className="entry-payment">
                        Payment: {entry.paymentMethod.replace('_', ' ')}
                        {entry.bankName && ` - ${entry.bankName}`}
                      </div>
                      {entry.notes && <div className="entry-notes">{entry.notes}</div>}
                    </div>
                    <button
                      className="delete-button"
                      onClick={() => handleDeleteEntry(entry)}
                      title="Delete entry"
                    >
                      🗑️
                    </button>
                  </div>
                  <div className="entry-footer">
                    <div className={`entry-amount ${isCredit ? 'credit' : 'debit'}`}>
                      {formatCurrency(entry.amount)}
                    </div>
                    <div className="running-balance">
                      Balance: {formatCurrency(runningBalance)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <button className="fab" onClick={() => navigate(`/customer/${id}/add-entry`)}>
        +
      </button>
    </div>
  );
}
