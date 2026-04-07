import React, { useState, useEffect } from 'react';
import { useClients } from '../../contexts/ClientContext';
import { useInvoices } from '../../contexts/InvoiceContext';
import CreateClientForm from '../forms/CreateClientForm';
import EditClientForm from '../forms/EditClientForm';

const Clients = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [clientsWithStats, setClientsWithStats] = useState([]);
  
  const { clients, addClient, updateClient, deleteClient } = useClients();
  const { invoices } = useInvoices();

  useEffect(() => {
    // Check if we should show create form from URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'add') {
      setShowCreateForm(true);
    }
  }, []);

  useEffect(() => {
    // Calculate real-time stats for each client when clients or invoices change
    const updatedClientsWithStats = clients.map(client => {
      // Find all invoices for this client (try both clientId and clientName matching)
      const clientInvoices = invoices.filter(inv => 
        inv.clientId === client._id || 
        inv.clientName === client.name
      );
      
      // Calculate total amount from all client invoices
      const totalAmount = clientInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
      
      // Find the most recent invoice date
      const lastInvoice = clientInvoices.length > 0 
        ? Math.max(...clientInvoices.map(inv => new Date(inv.date).getTime()))
        : null;
      
      return {
        ...client,
        totalInvoices: clientInvoices.length,
        totalAmount,
        lastInvoice: lastInvoice ? new Date(lastInvoice).toISOString().split('T')[0] : null,
        // Add paid/pending breakdown for better insights
        paidAmount: clientInvoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + (inv.total || 0), 0),
        pendingAmount: clientInvoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + (inv.total || 0), 0)
      };
    });
    
    setClientsWithStats(updatedClientsWithStats);
  }, [clients, invoices]);

  const handleCreateClient = async (clientData) => {
    await addClient(clientData);
    setShowCreateForm(false);
  };



  const handleViewClient = (client) => {
    alert(`Viewing customer: ${client.name}\nEmail: ${client.email}\nPhone: ${client.phone}\nCompany: ${client.company || 'N/A'}`);
  };

  const handleEditClient = (client) => {
    setEditingClient(client);
    setShowEditForm(true);
  };

  const handleUpdateClient = async (clientData) => {
    if (editingClient) {
      await updateClient(editingClient._id, clientData);
      setShowEditForm(false);
      setEditingClient(null);
    }
  };

  const handleClientDelete = async (clientId) => {
    await deleteClient(clientId);
    setShowEditForm(false);
    setEditingClient(null);
  };



  const filteredClients = clientsWithStats.filter(client =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.email.toLowerCase().includes(searchTerm.toLowerCase())
  );



  return (
    <div className="page-content">


      {/* Customer Statistics */}
      <div className="metrics-grid">
        <div className="metric-card blue">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-users"></i>
            </div>
            <div className="metric-value">{clients.length}</div>
            <div className="metric-label">Total Customers</div>
            <div className="metric-subtitle">{clients.filter(c => c.status === 'active' || !c.status).length} active, {clients.filter(c => c.status === 'inactive').length} inactive</div>
          </div>
        </div>
        
        <div className="metric-card green">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-file-invoice"></i>
            </div>
            <div className="metric-value">{invoices.length}</div>
            <div className="metric-label">Total Invoices</div>
            <div className="metric-subtitle">Avg. {clients.length > 0 ? (invoices.length / clients.length).toFixed(1) : 0} per customer</div>
          </div>
        </div>
        
        <div className="metric-card orange">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-rupee-sign"></i>
            </div>
            <div className="metric-value">₹{filteredClients.reduce((sum, client) => sum + client.totalAmount, 0).toLocaleString()}</div>
            <div className="metric-label">Total Revenue</div>
            <div className="metric-subtitle">From all customers</div>
          </div>
        </div>
        
        <div className="metric-card pink">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <div className="metric-value">₹{Math.round(filteredClients.reduce((sum, client) => sum + client.totalAmount, 0) / filteredClients.length || 0).toLocaleString()}</div>
            <div className="metric-label">Average per Customer</div>
            <div className="metric-subtitle">Revenue per customer</div>
          </div>
        </div>
      </div>

      {/* Customer Management Header */}
      <div className="card">
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3><i className="fas fa-users"></i> Customer Management</h3>
          <button className="btn-primary" onClick={() => setShowCreateForm(true)}>
            <i className="fas fa-user-plus"></i> Add New Customer
          </button>
        </div>
        <div className="card-body">
          {/* Search */}
          <div style={{ marginBottom: '20px' }}>
            <div className="search-box" style={{ width: '300px' }}>
              <i className="fas fa-search"></i>
              <input 
                type="text" 
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Contact</th>
                  <th>Company</th>
                  <th>Invoices</th>
                  <th>Total Amount</th>
                  <th>Last Invoice</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map(client => (
                  <tr key={client._id}>
                    <td>
                      <div className="client-cell">
                        <div className="client-avatar small">
                          {client.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                        </div>
                        <div>
                          <div className="client-name">{client.name}</div>
                          <div className="client-email">{client.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{client.phone}</td>
                    <td>{client.company || 'N/A'}</td>
                    <td>{client.totalInvoices}</td>
                    <td className="amount">
                      <div className="amount-breakdown">
                        <div className="total-amount">₹{client.totalAmount.toLocaleString()}</div>
                        {client.totalAmount > 0 && (
                          <div className="amount-details">
                            <span className="paid-amount">₹{client.paidAmount.toLocaleString()} paid</span>
                            {client.pendingAmount > 0 && (
                              <span className="pending-amount">₹{client.pendingAmount.toLocaleString()} pending</span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td>{client.lastInvoice ? new Date(client.lastInvoice).toLocaleDateString() : 'N/A'}</td>
                    <td>
                      <div className="action-buttons">
                        <button className="action-btn view" title="View Customer" onClick={() => handleViewClient(client)}>
                          <i className="fas fa-eye"></i>
                        </button>
                        <button className="action-btn edit" title="Edit Customer" onClick={() => handleEditClient(client)}>
                          <i className="fas fa-edit"></i>
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredClients.length === 0 && (
              <div className="empty-state">
                <i className="fas fa-users"></i>
                <h3>No customers found</h3>
                <p>Try adjusting your search criteria or add a new customer</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="summary-stats">
        <div className="stat-item">
          <span className="stat-label">Total Customers:</span>
          <span className="stat-value">{filteredClients.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Active Customers:</span>
          <span className="stat-value">
            {filteredClients.filter(c => c.status === 'active').length}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Total Revenue:</span>
          <span className="stat-value">
            ₹{filteredClients.reduce((sum, client) => sum + client.totalAmount, 0).toLocaleString()}
          </span>
        </div>
      </div>

      {/* Create Customer Form Modal */}
      {showCreateForm && (
        <CreateClientForm
          onSubmit={handleCreateClient}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {/* Edit Customer Form Modal */}
      {showEditForm && (
        <EditClientForm
          client={editingClient}
          onSubmit={handleUpdateClient}
          onCancel={() => {
            setShowEditForm(false);
            setEditingClient(null);
          }}
          onDelete={handleClientDelete}
        />
      )}
    </div>
  );
};

export default Clients;
