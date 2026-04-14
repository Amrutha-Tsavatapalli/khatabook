import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../storage';
import { Entry, Customer } from '../types';
import './BankTransactions.css';

export default function BankTransactions() {
  const navigate = useNavigate();
  const [bankName, setBankName] = useState('');
  const [allEntries, setAllEntries] = useState<Entry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<Entry[]>([]);
  const [customers, setCustomers] = useState<Map<string, Customer>>(new Map());
  const [availableBanks, setAvailableBanks] = useState<string[]>([]);

  useEffect(() => {
    const loadedCustomers = storage.getCustomers();
    const customerMap = new Map<string, Customer>();
    loadedCustomers.forEach(c => customerMap.set(c.id, c));
    setCustomers(customerMap);

    const entries = storage.getEntries();
    const bankEntries = entries.filter(e => e.paymentMethod === 'bank_transfer');
    setAllEntries(bankEntries);

    // Extract unique bank names
    const banks = new Set<string>();
    bankEntries.forEach(e => {
      if (e.bankName && e.bankName.trim()) {
        banks.add(e.bankName.trim());
      }
    });
    setAvailableBanks(Array.from(banks).sort());
  }, []);

  useEffect(() => {
    if (!bankName.trim()) {
      setFilteredEntries([]);
      return;
    }

    const filtered = allEntries.filter(entry => 
      entry.bankName && 
      entry.bankName.toLowerCase().includes(bankName.toLowerCase())
    );

    const sorted = filtered.sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    setFilteredEntries(sorted);
  }, [bankName, allEntries]);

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

  const getTotalAmount = () => {
    return filteredEntries.reduce((sum, entry) => sum + entry.amount, 0);
  };

  const getTotalCredit = () => {
    return filteredEntries
      .filter(e => e.type === 'credit')
      .reduce((sum, entry) => sum + entry.amount, 0);
  };

  const getTotalDebit = () => {
    return filteredEntries
      .filter(e => e.type === 'debit')
      .reduce((sum, entry) => sum + entry.amount, 0);
  };

  return (
    <div className="page-container">
      <div className="app-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ←
        </button>
        <h1 className="app-title">Bank Transactions</h1>
      </div>

      <div className="bank-content">
        <div className="search-section">
          <div className="form-group">
            <label htmlFor="bankSearch">Search by Bank Name</label>
            <input
              id="bankSearch"
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="Enter bank name (e.g., HDFC, SBI)"
              className="bank-search-input"
              autoFocus
            />
          </div>

          {availableBanks.length > 0 && (
            <div className="available-banks">
              <p className="banks-label">Available Banks:</p>
              <div className="bank-chips">
                {availableBanks.map(bank => (
                  <button
                    key={bank}
                    type="button"
                    className={`bank-chip ${bankName === bank ? 'active' : ''}`}
                    onClick={() => setBankName(bank)}
                  >
                    {bank}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {bankName.trim() && (
          <>
            {filteredEntries.length > 0 ? (
              <>
                <div className="summary-section">
                  <div className="summary-card">
                    <div className="summary-label">Total Transactions</div>
                    <div className="summary-value">{filteredEntries.length}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-label">You Gave</div>
                    <div className="summary-value credit">{formatCurrency(getTotalCredit())}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-label">You Got</div>
                    <div className="summary-value debit">{formatCurrency(getTotalDebit())}</div>
                  </div>
                  <div className="summary-card">
                    <div className="summary-label">Total Amount</div>
                    <div className="summary-value">{formatCurrency(getTotalAmount())}</div>
                  </div>
                </div>

                <div className="transactions-list">
                  <h3 className="list-title">Transactions ({filteredEntries.length})</h3>
                  {filteredEntries.map(entry => {
                    const customer = customers.get(entry.customerId);
                    const isCredit = entry.type === 'credit';

                    return (
                      <div key={entry.id} className="transaction-card">
                        <div className="transaction-header">
                          <div className="transaction-info">
                            <div className="customer-name">{customer?.name || 'Unknown'}</div>
                            <div className="transaction-date">{formatDate(entry.date)}</div>
                            <div className={`transaction-type ${isCredit ? 'credit' : 'debit'}`}>
                              {isCredit ? 'You gave (Credit ↑)' : 'You received (Debit ↓)'}
                            </div>
                            {entry.bankName && (
                              <div className="bank-badge">🏦 {entry.bankName}</div>
                            )}
                            {entry.isSplit && entry.splitFromAmount && (
                              <div className="split-badge">
                                🔀 Split from ₹{entry.splitFromAmount.toLocaleString('en-IN')}
                              </div>
                            )}
                            {entry.notes && <div className="transaction-notes">{entry.notes}</div>}
                          </div>
                          <div className={`transaction-amount ${isCredit ? 'credit' : 'debit'}`}>
                            {formatCurrency(entry.amount)}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <p className="empty-text">No transactions found</p>
                <p className="empty-subtext">No bank transactions for "{bankName}"</p>
              </div>
            )}
          </>
        )}

        {!bankName.trim() && allEntries.length > 0 && (
          <div className="info-message">
            <p>Enter a bank name to view transactions</p>
            <p className="info-subtext">Total bank transactions: {allEntries.length}</p>
          </div>
        )}

        {allEntries.length === 0 && (
          <div className="empty-state">
            <p className="empty-text">No bank transactions yet</p>
            <p className="empty-subtext">Bank transactions will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}
