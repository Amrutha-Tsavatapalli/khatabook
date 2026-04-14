import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { storage } from '../storage';
import { Customer, Entry, SplitPerson } from '../types';
import './Form.css';

export default function AddEntry() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'credit' | 'debit'>('credit');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'bank_transfer' | 'other'>('cash');
  const [bankName, setBankName] = useState('');
  const [notes, setNotes] = useState('');
  const [enableSplit, setEnableSplit] = useState(false);
  const [splitPersons, setSplitPersons] = useState<SplitPerson[]>([]);

  useEffect(() => {
    if (!id) return;
    
    const customers = storage.getCustomers();
    const foundCustomer = customers.find(c => c.id === id);
    
    if (!foundCustomer) {
      navigate('/');
      return;
    }

    setCustomer(foundCustomer);
    setAllCustomers(customers);
  }, [id, navigate]);

  const addSplitPerson = () => {
    setSplitPersons([...splitPersons, { customerId: '', customerName: '', amount: '' }]);
  };

  const removeSplitPerson = (index: number) => {
    setSplitPersons(splitPersons.filter((_, i) => i !== index));
  };

  const updateSplitPerson = (index: number, field: keyof SplitPerson, value: string) => {
    const updated = [...splitPersons];
    if (field === 'customerId') {
      const selectedCustomer = allCustomers.find(c => c.id === value);
      updated[index] = {
        ...updated[index],
        customerId: value,
        customerName: selectedCustomer?.name || ''
      };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setSplitPersons(updated);
  };

  const autoSplitEqually = () => {
    if (!amount || splitPersons.length === 0) return;
    const totalAmount = parseFloat(amount);
    const perPerson = (totalAmount / splitPersons.length).toFixed(2);
    const updated = splitPersons.map(person => ({ ...person, amount: perPerson }));
    setSplitPersons(updated);
  };

  const getTotalSplitAmount = () => {
    return splitPersons.reduce((sum, person) => sum + (parseFloat(person.amount) || 0), 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount.trim() || parseFloat(amount) <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    if (!id) return;

    const totalAmount = parseFloat(amount);

    // Handle split transaction
    if (enableSplit && splitPersons.length > 0) {
      // Validate split
      const validSplits = splitPersons.filter(p => p.customerId && parseFloat(p.amount) > 0);
      
      if (validSplits.length === 0) {
        alert('Please add at least one person with a valid amount');
        return;
      }

      const splitTotal = validSplits.reduce((sum, p) => sum + parseFloat(p.amount), 0);
      
      if (Math.abs(splitTotal - totalAmount) > 0.01) {
        alert(`Split total (₹${splitTotal.toFixed(2)}) must equal main amount (₹${totalAmount.toFixed(2)})`);
        return;
      }

      // Create parent transaction ID
      const parentId = Date.now().toString();

      // Create entries for each split person
      validSplits.forEach((split, index) => {
        const entry: Entry = {
          id: `${parentId}-${index}`,
          customerId: split.customerId,
          type,
          amount: parseFloat(split.amount),
          date: new Date().toISOString(),
          paymentMethod,
          bankName: paymentMethod === 'bank_transfer' && bankName.trim() ? bankName.trim() : undefined,
          notes: split.notes?.trim() || `Split from ₹${totalAmount} transaction`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          parentTransactionId: parentId,
          isSplit: true,
          splitFromAmount: totalAmount,
        };
        storage.addEntry(entry);
      });

      alert('Split transaction saved successfully!');
      navigate(`/customer/${id}`);
    } else {
      // Regular single transaction
      const entry: Entry = {
        id: Date.now().toString(),
        customerId: id,
        type,
        amount: totalAmount,
        date: new Date().toISOString(),
        paymentMethod,
        bankName: paymentMethod === 'bank_transfer' && bankName.trim() ? bankName.trim() : undefined,
        notes: notes.trim() || undefined,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      storage.addEntry(entry);
      navigate(`/customer/${id}`);
    }
  };

  if (!customer) {
    return <div>Loading...</div>;
  }

  return (
    <div className="page-container">
      <div className="app-header">
        <button className="back-button" onClick={() => navigate(`/customer/${id}`)}>
          ←
        </button>
        <h1 className="app-title">Add Entry</h1>
      </div>

      <form className="form-container" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Customer</label>
          <input
            type="text"
            value={customer.name}
            disabled
            className="disabled-input"
          />
        </div>

        <div className="form-group">
          <label>Transaction Type</label>
          <div className="button-group">
            <button
              type="button"
              className={`toggle-button ${type === 'credit' ? 'active' : ''}`}
              onClick={() => setType('credit')}
            >
              You Gave<br/>(Credit)
            </button>
            <button
              type="button"
              className={`toggle-button ${type === 'debit' ? 'active' : ''}`}
              onClick={() => setType('debit')}
            >
              You Got<br/>(Debit)
            </button>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount *</label>
          <div className="input-with-prefix">
            <span className="input-prefix">₹</span>
            <input
              id="amount"
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              min="0.01"
              step="0.01"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Payment Method</label>
          <div className="chip-group">
            <button
              type="button"
              className={`chip ${paymentMethod === 'cash' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('cash')}
            >
              Cash
            </button>
            <button
              type="button"
              className={`chip ${paymentMethod === 'upi' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('upi')}
            >
              UPI
            </button>
            <button
              type="button"
              className={`chip ${paymentMethod === 'bank_transfer' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('bank_transfer')}
            >
              Bank
            </button>
            <button
              type="button"
              className={`chip ${paymentMethod === 'other' ? 'active' : ''}`}
              onClick={() => setPaymentMethod('other')}
            >
              Other
            </button>
          </div>
        </div>

        {paymentMethod === 'bank_transfer' && (
          <div className="form-group">
            <label htmlFor="bankName">Bank Name (Optional)</label>
            <input
              id="bankName"
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="e.g., HDFC, SBI, ICICI"
            />
          </div>
        )}

        {!enableSplit && (
          <div className="form-group">
            <label htmlFor="notes">Notes (Optional)</label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes"
              rows={3}
            />
          </div>
        )}

        {/* Split Transaction Section */}
        <div className="form-group">
          <div className="split-toggle">
            <label>
              <input
                type="checkbox"
                checked={enableSplit}
                onChange={(e) => {
                  setEnableSplit(e.target.checked);
                  if (e.target.checked && splitPersons.length === 0) {
                    setSplitPersons([{ customerId: '', customerName: '', amount: '' }]);
                  }
                }}
              />
              <span style={{ marginLeft: '8px' }}>Split by Person</span>
            </label>
          </div>
        </div>

        {enableSplit && (
          <div className="split-section">
            <div className="split-header">
              <h3>Split Transaction</h3>
              {splitPersons.length > 0 && (
                <button
                  type="button"
                  className="btn-link"
                  onClick={autoSplitEqually}
                >
                  Split Equally
                </button>
              )}
            </div>

            {splitPersons.map((person, index) => (
              <div key={index} className="split-person-card">
                <div className="split-person-header">
                  <span>Person {index + 1}</span>
                  <button
                    type="button"
                    className="btn-remove"
                    onClick={() => removeSplitPerson(index)}
                  >
                    ✕
                  </button>
                </div>
                
                <div className="form-group">
                  <label>Customer *</label>
                  <select
                    value={person.customerId}
                    onChange={(e) => updateSplitPerson(index, 'customerId', e.target.value)}
                    required={enableSplit}
                  >
                    <option value="">Select customer</option>
                    {allCustomers.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Amount *</label>
                  <div className="input-with-prefix">
                    <span className="input-prefix">₹</span>
                    <input
                      type="number"
                      value={person.amount}
                      onChange={(e) => updateSplitPerson(index, 'amount', e.target.value)}
                      placeholder="0"
                      min="0.01"
                      step="0.01"
                      required={enableSplit}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Notes (Optional)</label>
                  <input
                    type="text"
                    value={person.notes || ''}
                    onChange={(e) => updateSplitPerson(index, 'notes', e.target.value)}
                    placeholder="Add notes for this person"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              className="btn btn-secondary"
              onClick={addSplitPerson}
              style={{ width: '100%', marginBottom: '16px' }}
            >
              + Add Person
            </button>

            {splitPersons.length > 0 && (
              <div className="split-summary">
                <div className="split-summary-row">
                  <span>Total Amount:</span>
                  <span className="split-amount">₹{parseFloat(amount || '0').toFixed(2)}</span>
                </div>
                <div className="split-summary-row">
                  <span>Split Total:</span>
                  <span className={`split-amount ${Math.abs(getTotalSplitAmount() - parseFloat(amount || '0')) < 0.01 ? 'valid' : 'invalid'}`}>
                    ₹{getTotalSplitAmount().toFixed(2)}
                  </span>
                </div>
                {Math.abs(getTotalSplitAmount() - parseFloat(amount || '0')) > 0.01 && (
                  <div className="split-error">
                    Split total must equal main amount
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate(`/customer/${id}`)}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save Entry
          </button>
        </div>
      </form>
    </div>
  );
}
