import React from "react";
import { useNavigate } from "react-router-dom";
import { useInvoices } from "../contexts/InvoiceContext";
import { useClients } from "../contexts/ClientContext";

const Dashboard = () => {
  const navigate = useNavigate();
  const { invoices } = useInvoices();
  const { clients } = useClients();

  // Compute stats directly from invoices
  const paidAmount = invoices.filter(inv => inv.status === "paid").reduce((sum, inv) => sum + (inv.total || 0), 0);
  const pendingAmount = invoices.filter(inv => inv.status === "pending").reduce((sum, inv) => sum + (inv.total || 0), 0);
  const overdueAmount = invoices.filter(inv => inv.status === "overdue").reduce((sum, inv) => sum + (inv.total || 0), 0);

  // Get recent invoices (last 5, sorted by date)
  const recentInvoices = invoices
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const handleViewInvoice = (invoice) => {
    alert(
      `Viewing Invoice: ${invoice.invoiceNumber || invoice.id}\nClient: ${invoice.clientName}\nAmount: ₹${invoice.amount?.toLocaleString()}\nStatus: ${invoice.status}`,
    );
  };

  const handleEditInvoice = (invoice) => {
    alert(
      `Edit functionality for invoice ${invoice.invoiceNumber || invoice.id} - Coming soon!`,
    );
  };

  const handleDownloadInvoice = (invoice) => {
    alert(
      `Downloading PDF for invoice ${invoice.invoiceNumber || invoice.id} - Coming soon!`,
    );
  };

  return (
    <div className="page-content">
      {/* Hero Section */}
      <div className="hero-section">
        <h1>
          <i className="fas fa-chart-line"></i> Welcome to Your Dashboard
        </h1>
        <p>Here's an overview of your business performance and key metrics</p>
      </div>

      {/* Stats Cards */}
      <div className="metrics-grid">
        <div className="metric-card blue">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-file-invoice"></i>
            </div>
            <div className="metric-value">{invoices.length}</div>
            <div className="metric-label">Total Invoices</div>
            <div className="metric-subtitle">All time</div>
          </div>
        </div>

        <div className="metric-card green">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <div className="metric-value">₹{paidAmount.toLocaleString()}</div>
            <div className="metric-label">Total Revenue</div>
            <div className="metric-subtitle">All-time revenue</div>
          </div>
        </div>

        <div className="metric-card orange">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-exclamation-circle"></i>
            </div>
            <div className="metric-value">₹{overdueAmount.toLocaleString()}</div>
            <div className="metric-label">Total Overdue</div>
            <div className="metric-subtitle">₹{pendingAmount.toLocaleString()} pending</div>
          </div>
        </div>

        <div className="metric-card pink">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-users"></i>
            </div>
            <div className="metric-value">{clients.length}</div>
            <div className="metric-label">Total Customers</div>
            <div className="metric-subtitle">
              {clients.filter((c) => c.status === "active" || !c.status).length}{" "}
              active clients
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h3>
            <i className="fas fa-file-invoice"></i> Recent Invoices
          </h3>
        </div>
        <div className="card-body">
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Client</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentInvoices.length > 0 ? (
                recentInvoices.map((invoice, index) => (
                  <tr key={invoice._id || index}>
                    <td className="invoice-id">
                      {invoice.invoiceNumber ||
                        `INV-${String(index + 1).padStart(3, "0")}`}
                    </td>
                    <td>
                      <div className="client-cell">
                        <div className="client-avatar small">
                          {(invoice.clientName || "Unknown")
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                            .toUpperCase()}
                        </div>
                        <div>
                          <div className="client-name">
                            {invoice.clientName || "Unknown Client"}
                          </div>
                          <div className="client-email">
                            {invoice.clientEmail || ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>{new Date(invoice.date).toLocaleDateString()}</div>
                      <div style={{ fontSize: "12px", color: "#427A76" }}>
                        {(() => {
                          const days = Math.floor(
                            (new Date() - new Date(invoice.date)) /
                              (1000 * 60 * 60 * 24),
                          );
                          if (days === 0) return "Today";
                          if (days === 1) return "Yesterday";
                          if (days < 7) return `${days} days ago`;
                          if (days < 30)
                            return `${Math.floor(days / 7)} weeks ago`;
                          return `${Math.floor(days / 30)} months ago`;
                        })()}
                      </div>
                    </td>
                    <td className="amount">
                      ₹{(invoice.total || 0).toLocaleString()}
                    </td>
                    <td>
                      <span className={`status ${invoice.status || "pending"}`}>
                        {(invoice.status || "pending").toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn view"
                          title="View Invoice"
                          onClick={() => handleViewInvoice(invoice)}
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        {invoice.status === "paid" ? (
                          <button
                            className="action-btn download"
                            title="Download PDF"
                            onClick={() => handleDownloadInvoice(invoice)}
                          >
                            <i className="fas fa-download"></i>
                          </button>
                        ) : (
                          <button
                            className="action-btn edit"
                            title="Edit Invoice"
                            onClick={() => handleEditInvoice(invoice)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-cell">
                    <div className="empty-state-small">
                      <i className="fas fa-file-invoice"></i>
                      <p>No invoices created yet</p>
                      <button
                        className="btn-primary small"
                        onClick={() => navigate("/invoices")}
                      >
                        Create First Invoice
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
