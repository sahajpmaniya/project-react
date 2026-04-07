import React, { useState, useEffect } from 'react';
import { useProducts } from '../../contexts/ProductContext';

const CreateInvoiceForm = ({ invoice, clients, onSubmit, onCancel, onDelete }) => {
  const { products } = useProducts();
  const [formData, setFormData] = useState({
    clientId: '',
    clientName: '',
    date: new Date().toISOString().split('T')[0],
    dueDate: '',
    items: [{ productId: '', description: '', quantity: 1, rate: 0, amount: 0 }],
    subtotal: 0,
    tax: 18,
    total: 0,
    notes: ''
  });

  useEffect(() => {
    if (invoice) {
      setFormData({
        clientId: invoice.clientId || '',
        clientName: invoice.clientName || '',
        date: invoice.date ? new Date(invoice.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        dueDate: invoice.dueDate ? new Date(invoice.dueDate).toISOString().split('T')[0] : '',
        items: invoice.items || [{ productId: '', description: '', quantity: 1, rate: 0, amount: 0 }],
        subtotal: invoice.subtotal || 0,
        tax: invoice.tax || 18,
        total: invoice.total || 0,
        notes: invoice.notes || ''
      });
    }
  }, [invoice]);

  const handleInputChange = (field, value) => {
    setFormData(prev => {
      const updated = { ...prev, [field]: value };
      
      if (field === 'clientId') {
        const selectedClient = clients && clients.find(c => c._id === value);
        updated.clientName = selectedClient ? selectedClient.name : '';
      }
      
      if (field === 'date') {
        // Auto-set due date to 30 days from invoice date
        const invoiceDate = new Date(value);
        const dueDate = new Date(invoiceDate);
        dueDate.setDate(dueDate.getDate() + 30);
        updated.dueDate = dueDate.toISOString().split('T')[0];
      }
      
      return updated;
    });
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...formData.items];
    updatedItems[index] = { ...updatedItems[index], [field]: value };
    
    // If product is selected, auto-fill description and rate
    if (field === 'productId' && value) {
      const selectedProduct = products.find(p => p._id === value);
      if (selectedProduct) {
        updatedItems[index].description = selectedProduct.name;
        updatedItems[index].rate = selectedProduct.price;
      }
    }
    
    // Calculate amount for this item
    if (field === 'quantity' || field === 'rate' || field === 'productId') {
      updatedItems[index].amount = updatedItems[index].quantity * updatedItems[index].rate;
    }
    
    // Calculate totals
    const subtotal = updatedItems.reduce((sum, item) => sum + item.amount, 0);
    const taxAmount = (subtotal * formData.tax) / 100;
    const total = subtotal + taxAmount;
    
    setFormData(prev => ({
      ...prev,
      items: updatedItems,
      subtotal,
      amount: total,
      total
    }));
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', description: '', quantity: 1, rate: 0, amount: 0 }]
    }));
  };

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      const updatedItems = formData.items.filter((_, i) => i !== index);
      const subtotal = updatedItems.reduce((sum, item) => sum + item.amount, 0);
      const taxAmount = (subtotal * formData.tax) / 100;
      const total = subtotal + taxAmount;
      
      setFormData(prev => ({
        ...prev,
        items: updatedItems,
        subtotal,
        amount: total,
        total
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.clientId || formData.items.some(item => !item.description)) {
      alert('Please fill in all required fields');
      return;
    }
    
    // Backend increments product usage on invoice creation
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content large">
        <div className="modal-header">
          <h2>{invoice ? 'Edit Invoice' : 'Create New Invoice'}</h2>
          <button className="close-btn" onClick={onCancel}>
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="invoice-form">
          <div className="form-section">
            <h3>Invoice Details</h3>
            <div className="form-grid">
              <div className="form-group">
                <label>Client *</label>
                <select
                  value={formData.clientId}
                  onChange={(e) => handleInputChange('clientId', e.target.value)}
                  className="form-select"
                  required
                >
                  <option value="">Select Client</option>
                  {clients.map(client => (
                    <option key={client._id} value={client._id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Invoice Date *</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => handleInputChange('date', e.target.value)}
                  className="form-input"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Due Date *</label>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={(e) => handleInputChange('dueDate', e.target.value)}
                  className="form-input"
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="section-header">
              <h3>Invoice Items</h3>
              <button type="button" className="btn-secondary" onClick={addItem}>
                <i className="fas fa-plus"></i> Add Item
              </button>
            </div>
            
            <div className="items-table">
              <table>
                <thead>
                  <tr>
                    <th>Item/Service</th>
                    <th>Description *</th>
                    <th>Qty</th>
                    <th>Rate (₹)</th>
                    <th>Amount (₹)</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.items.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <select
                          value={item.productId}
                          onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                          className="form-select"
                        >
                          <option value="">Select Item/Service</option>
                          {products.filter(p => p.inStock).map(product => (
                            <option key={product._id} value={product._id}>
                              {product.name} - ₹{product.price}/{product.unit}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                          className="form-input"
                          placeholder="Item description"
                          required
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value) || 0)}
                          className="form-input"
                          min="1"
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          value={item.rate}
                          onChange={(e) => handleItemChange(index, 'rate', parseFloat(e.target.value) || 0)}
                          className="form-input"
                          min="0"
                          step="0.01"
                        />
                      </td>
                      <td>₹{item.amount.toFixed(2)}</td>
                      <td>
                        <button
                          type="button"
                          className="action-btn delete"
                          onClick={() => removeItem(index)}
                          disabled={formData.items.length === 1}
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="form-section">
            <div className="invoice-totals">
              <div className="totals-row">
                <span>Subtotal:</span>
                <span>₹{formData.subtotal.toFixed(2)}</span>
              </div>
              <div className="totals-row">
                <span>Tax ({formData.tax}%):</span>
                <span>₹{((formData.subtotal * formData.tax) / 100).toFixed(2)}</span>
              </div>
              <div className="totals-row total">
                <span>Total:</span>
                <span>₹{formData.total.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="form-group full-width">
              <label>Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                className="form-textarea"
                rows="3"
                placeholder="Additional notes or terms..."
              />
            </div>
          </div>

          <div className="form-actions">
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" className="btn-secondary" onClick={onCancel}>
                Cancel
              </button>
              {invoice && invoice._id && onDelete && (
                <button 
                  type="button" 
                  className="btn-danger" 
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this invoice? This action cannot be undone.')) {
                      onDelete(invoice._id);
                    }
                  }}
                >
                  <i className="fas fa-trash"></i> Delete Invoice
                </button>
              )}
            </div>
            <button type="submit" className="btn-primary">
              {invoice && invoice._id ? 'Update Invoice' : 'Create Invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateInvoiceForm;
