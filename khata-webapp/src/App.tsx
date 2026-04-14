import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import AddCustomer from './pages/AddCustomer';
import CustomerLedger from './pages/CustomerLedger';
import AddEntry from './pages/AddEntry';
import BankTransactions from './pages/BankTransactions';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/add-customer" element={<AddCustomer />} />
        <Route path="/customer/:id" element={<CustomerLedger />} />
        <Route path="/customer/:id/add-entry" element={<AddEntry />} />
        <Route path="/bank-transactions" element={<BankTransactions />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
