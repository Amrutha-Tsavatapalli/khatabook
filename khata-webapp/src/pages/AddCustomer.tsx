import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from '../storage';
import { Customer } from '../types';
import './Form.css';

export default function AddCustomer() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [openingBalance, setOpeningBalance] = useState('');
  const [balanceType, setBalanceType] = useState<'credit' | 'debit'>('credit');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      alert('Please enter customer name');
      return;
    }
    if (!phoneNumber.trim()) {
      alert('Please enter phone number');
      return;
    }

    const customer: Customer = {
      id: Date.now().toString(),
      name: name.trim(),
      phoneNumber: phoneNumber.trim(),
      email: email.trim() || undefined,
      notes: notes.trim() || undefined,
      openingBalance: parseFloat(openingBalance) || 0,
      openingBalanceType: balanceType,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storage.addCustomer(customer);
    navigate('/');
  };

  return (
    <div className="page-container">
      <div className="app-header">
        <button className="back-button" onClick={() => navigate('/')}>
          ←
        </button>
        <h1 className="app-title">Add Customer</h1>
      </div>

      <form className="form-container" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Customer Name *</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter customer name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number *</label>
          <input
            id="phone"
            type="tel"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Enter phone number"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email (Optional)</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter email"
          />
        </div>

        <div className="form-group">
          <label htmlFor="opening-balance">Opening Balance (Optional)</label>
          <input
            id="opening-balance"
            type="number"
            value={openingBalance}
            onChange={(e) => setOpeningBalance(e.target.value)}
            placeholder="0"
            min="0"
            step="0.01"
          />
        </div>

        <div className="form-group">
          <label>Balance Type</label>
          <div className="button-group">
            <button
              type="button"
              className={`toggle-button ${balanceType === 'credit' ? 'active' : ''}`}
              onClick={() => setBalanceType('credit')}
            >
              You Gave (Credit)
            </button>
            <button
              type="button"
              className={`toggle-button ${balanceType === 'debit' ? 'active' : ''}`}
              onClick={() => setBalanceType('debit')}
            >
              You Got (Debit)
            </button>
          </div>
        </div>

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

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            Save Customer
          </button>
        </div>
      </form>
    </div>
  );
}
