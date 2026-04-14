import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../storage';
import { calculateAllBalances, getTotalReceivables, getTotalPayables, getNetBalance } from '../balance';
import { Customer, BalanceInfo } from '../types';
import './Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [balances, setBalances] = useState<Map<string, BalanceInfo>>(new Map());
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = () => {
    const loadedCustomers = storage.getCustomers();
    const loadedEntries = storage.getEntries();
    const calculatedBalances = calculateAllBalances(loadedCustomers, loadedEntries);
    
    setCustomers(loadedCustomers);
    setBalances(calculatedBalances);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    customer.phoneNumber.includes(searchQuery)
  );

  const totalReceivables = getTotalReceivables(balances);
  const totalPayables = getTotalPayables(balances);
  const netBalance = getNetBalance(balances);

  const formatCurrency = (amount: number) => {
    return `₹ ${Math.abs(amount).toLocaleString('en-IN')}`;
  };

  return (
    <div className="page-container">
      <div className="app-header">
        <h1 className="app-title">Khata Book</h1>
        <button 
          className="bank-button" 
          onClick={() => navigate('/bank-transactions')}
          title="View Bank Transactions"
        >
          🏦
        </button>
      </div>

      <div className="dashboard-content">
        <div className="summary-container">
          <div className="summary-cards">
            <div className="summary-card receivable-card">
              <div className="summary-label">You'll Get</div>
              <div className="summary-amount">{formatCurrency(totalReceivables)}</div>
            </div>
            <div className="summary-card payable-card">
              <div className="summary-label">You'll Give</div>
              <div className="summary-amount">{formatCurrency(totalPayables)}</div>
            </div>
          </div>
          <div className="net-balance">
            Net Balance: {formatCurrency(netBalance)} {netBalance > 0 ? '↑' : netBalance < 0 ? '↓' : ''}
          </div>
        </div>

        <div className="search-container">
          <input
            type="text"
            placeholder="🔍 Search customers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="list-header">
          <h2>Customers ({filteredCustomers.length})</h2>
        </div>

        <div className="customer-list">
          {filteredCustomers.length === 0 ? (
            <div className="empty-state">
              <p className="empty-text">No customers yet</p>
              <p className="empty-subtext">Tap + to add your first customer</p>
            </div>
          ) : (
            filteredCustomers.map(customer => {
              const balance = balances.get(customer.id);
              const balanceAmount = balance?.runningBalance || 0;
              const isPositive = balanceAmount > 0;
              const isZero = balanceAmount === 0;

              return (
                <div
                  key={customer.id}
                  className="customer-card"
                  onClick={() => navigate(`/customer/${customer.id}`)}
                >
                  <div className="customer-info">
                    <div className="customer-name">{customer.name}</div>
                    <div className="customer-phone">📱 {customer.phoneNumber}</div>
                    <div className="customer-balance-label">
                      {isPositive ? 'You will get' : !isZero ? 'You will give' : 'Settled'}
                    </div>
                  </div>
                  <div className="customer-balance">
                    <div className={`balance-amount ${isPositive ? 'positive' : !isZero ? 'negative' : ''}`}>
                      {formatCurrency(balanceAmount)}
                    </div>
                    <div className="balance-indicator">
                      {isPositive && '↑'}
                      {!isPositive && !isZero && '↓'}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <button className="fab" onClick={() => navigate('/add-customer')}>
        +
      </button>
    </div>
  );
}
