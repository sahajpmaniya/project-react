import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProductProvider } from './contexts/ProductContext';
import { ClientProvider } from './contexts/ClientContext';
import { InvoiceProvider } from './contexts/InvoiceContext';
import SigninForm from './components/auth/SigninForm';
import SignupForm from './components/auth/SignupForm';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Invoices from './components/pages/Invoices';
import Clients from './components/pages/Clients';
import Products from './components/pages/Products';
import Reports from './components/pages/Reports';
import Settings from './components/pages/Settings';
import './App.css';
import './styles/auth.css';
import './styles/dashboard.css';
import './styles/forms.css';
import './styles/reports.css';

function App() {
  return (
    <AuthProvider>
      <ProductProvider>
        <ClientProvider>
          <InvoiceProvider>
            <Router>
        <div className="App">
          <Routes>
            <Route path="/signin" element={<SigninForm />} />
            <Route path="/signup" element={<SignupForm />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/invoices" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Invoices />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/clients" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Clients />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/products" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Products />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/reports" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Reports />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/settings" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route path="/" element={<Navigate to="/signin" replace />} />
          </Routes>
            </div>
            </Router>
          </InvoiceProvider>
        </ClientProvider>
      </ProductProvider>
    </AuthProvider>
  );
}

export default App;
