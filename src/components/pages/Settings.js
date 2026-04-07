import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';

const DEFAULTS = {
  profile: {
    firstName: 'John',
    lastName: 'Doe',
    email: '',
    phone: '',
    company: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India'
  },
  company: {
    companyName: '',
    taxId: '',
    website: '',
    industry: 'Software Development',
    employees: '1-10',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY',
    logo: null
  },
  invoice: {
    invoicePrefix: 'INV',
    invoiceNumbering: 'auto',
    defaultDueDays: 30,
    defaultTaxRate: 18,
    defaultPaymentTerms: 'Net 30'
  }
};

const loadSaved = () => {
  try {
    const raw = localStorage.getItem('invoicePro_settings');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const Settings = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  const saved = loadSaved();

  const [profileData, setProfileData] = useState({
    ...DEFAULTS.profile,
    email: user?.email || '',
    firstName: user?.name?.split(' ')[0] || user?.email?.split('@')[0] || 'John',
    ...(saved?.profile || {})
  });

  const [companyData, setCompanyData] = useState({
    ...DEFAULTS.company,
    ...(saved?.company || {})
  });

  const [invoiceSettings, setInvoiceSettings] = useState({
    ...DEFAULTS.invoice,
    ...(saved?.invoice || {})
  });

  const handleProfileChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const handleCompanyChange = (field, value) => {
    setCompanyData(prev => ({ ...prev, [field]: value }));
  };

  const handleInvoiceChange = (field, value) => {
    setInvoiceSettings(prev => ({ ...prev, [field]: value }));
  };

  const saveSettings = () => {
    const settingsData = {
      profile: profileData,
      company: companyData,
      invoice: invoiceSettings,
      lastUpdated: new Date().toISOString()
    };
    localStorage.setItem('invoicePro_settings', JSON.stringify(settingsData));
    alert('Settings saved successfully!');
  };



  return (
    <div className="page-content">


      {/* Save Actions */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
        <button className="btn-primary" onClick={saveSettings}>
          <i className="fas fa-save"></i> Save Changes
        </button>
      </div>

      {/* Settings Tabs */}
      <div className="settings-tabs">
        <button 
          className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <i className="fas fa-user"></i> Profile
        </button>
        <button 
          className={`tab-btn ${activeTab === 'company' ? 'active' : ''}`}
          onClick={() => setActiveTab('company')}
        >
          <i className="fas fa-building"></i> Company
        </button>
        <button 
          className={`tab-btn ${activeTab === 'invoices' ? 'active' : ''}`}
          onClick={() => setActiveTab('invoices')}
        >
          <i className="fas fa-file-invoice"></i> Invoices
        </button>

      </div>

      {/* Profile Settings */}
      {activeTab === 'profile' && (
        <div className="settings-content">
          <div className="card">
            <div className="card-header">
              <h3>Personal Information</h3>
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>First Name</label>
                  <input 
                    type="text" 
                    value={profileData.firstName}
                    onChange={(e) => handleProfileChange('firstName', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input 
                    type="text" 
                    value={profileData.lastName}
                    onChange={(e) => handleProfileChange('lastName', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Email Address</label>
                  <input 
                    type="email" 
                    value={profileData.email}
                    onChange={(e) => handleProfileChange('email', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input 
                    type="tel" 
                    value={profileData.phone}
                    onChange={(e) => handleProfileChange('phone', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group full-width">
                  <label>Company</label>
                  <input 
                    type="text" 
                    value={profileData.company}
                    onChange={(e) => handleProfileChange('company', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group full-width">
                  <label>Address</label>
                  <input 
                    type="text" 
                    value={profileData.address}
                    onChange={(e) => handleProfileChange('address', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>City</label>
                  <input 
                    type="text" 
                    value={profileData.city}
                    onChange={(e) => handleProfileChange('city', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>State</label>
                  <input 
                    type="text" 
                    value={profileData.state}
                    onChange={(e) => handleProfileChange('state', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>ZIP Code</label>
                  <input 
                    type="text" 
                    value={profileData.zipCode}
                    onChange={(e) => handleProfileChange('zipCode', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <select 
                    value={profileData.country}
                    onChange={(e) => handleProfileChange('country', e.target.value)}
                    className="form-select"
                  >
                    <option value="India">India</option>
                    <option value="United States">United States</option>
                    <option value="Canada">Canada</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Australia">Australia</option>
                    <option value="Germany">Germany</option>
                    <option value="France">France</option>
                    <option value="Singapore">Singapore</option>
                    <option value="UAE">UAE</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Company Settings */}
      {activeTab === 'company' && (
        <div className="settings-content">
          <div className="card">
            <div className="card-header">
              <h3><i className="fas fa-building"></i> Company Information</h3>
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Company Name</label>
                  <input 
                    type="text" 
                    value={companyData.companyName}
                    onChange={(e) => handleCompanyChange('companyName', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Tax ID</label>
                  <input 
                    type="text" 
                    value={companyData.taxId}
                    onChange={(e) => handleCompanyChange('taxId', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Website</label>
                  <input 
                    type="url" 
                    value={companyData.website}
                    onChange={(e) => handleCompanyChange('website', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Industry</label>
                  <select 
                    value={companyData.industry}
                    onChange={(e) => handleCompanyChange('industry', e.target.value)}
                    className="form-select"
                  >
                    <option value="Software Development">Software Development</option>
                    <option value="Consulting">Consulting</option>
                    <option value="Design">Design</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Company Size</label>
                  <select 
                    value={companyData.employees}
                    onChange={(e) => handleCompanyChange('employees', e.target.value)}
                    className="form-select"
                  >
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="200+">200+ employees</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Currency</label>
                  <select 
                    value={companyData.currency}
                    onChange={(e) => handleCompanyChange('currency', e.target.value)}
                    className="form-select"
                  >
                    <option value="INR">INR - Indian Rupee</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                    <option value="GBP">GBP - British Pound</option>
                    <option value="CAD">CAD - Canadian Dollar</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Timezone</label>
                  <select 
                    value={companyData.timezone}
                    onChange={(e) => handleCompanyChange('timezone', e.target.value)}
                    className="form-select"
                  >
                    <option value="Asia/Kolkata">India Standard Time</option>
                    <option value="America/New_York">Eastern Time</option>
                    <option value="America/Chicago">Central Time</option>
                    <option value="America/Denver">Mountain Time</option>
                    <option value="America/Los_Angeles">Pacific Time</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date Format</label>
                  <select 
                    value={companyData.dateFormat}
                    onChange={(e) => handleCompanyChange('dateFormat', e.target.value)}
                    className="form-select"
                  >
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Settings */}
      {activeTab === 'invoices' && (
        <div className="settings-content">
          <div className="card">
            <div className="card-header">
              <h3><i className="fas fa-file-invoice"></i> Invoice Configuration</h3>
            </div>
            <div className="card-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Invoice Prefix</label>
                  <input 
                    type="text" 
                    value={invoiceSettings.invoicePrefix}
                    onChange={(e) => handleInvoiceChange('invoicePrefix', e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Default Due Days</label>
                  <input 
                    type="number" 
                    value={invoiceSettings.defaultDueDays}
                    onChange={(e) => handleInvoiceChange('defaultDueDays', parseInt(e.target.value))}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Default Tax Rate (%)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    value={invoiceSettings.defaultTaxRate}
                    onChange={(e) => handleInvoiceChange('defaultTaxRate', parseFloat(e.target.value))}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Payment Terms</label>
                  <select 
                    value={invoiceSettings.defaultPaymentTerms}
                    onChange={(e) => handleInvoiceChange('defaultPaymentTerms', e.target.value)}
                    className="form-select"
                  >
                    <option value="Net 15">Net 15</option>
                    <option value="Net 30">Net 30</option>
                    <option value="Net 60">Net 60</option>
                    <option value="Due on Receipt">Due on Receipt</option>
                  </select>
                </div>
              </div>
              

              

            </div>
          </div>
        </div>
      )}




    </div>
  );
};

export default Settings;