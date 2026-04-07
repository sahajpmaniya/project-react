import React, { useState, useEffect } from "react";
import { useInvoices } from "../../contexts/InvoiceContext";
import { useClients } from "../../contexts/ClientContext";
import CreateInvoiceForm from "../forms/CreateInvoiceForm";

const Invoices = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [processingInvoice, setProcessingInvoice] = useState(null);

  const {
    invoices,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    updateInvoiceStatus,
  } = useInvoices();
  const { clients } = useClients();

  useEffect(() => {
    // Check if we should show create form from URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("action") === "create") {
      const clientId = urlParams.get("clientId");
      const clientName = urlParams.get("clientName");

      if (clientId && clientName) {
        // Pre-populate with selected client
        setEditingInvoice({
          clientId,
          clientName,
          date: new Date().toISOString().split("T")[0],
          items: [
            { productId: "", description: "", quantity: 1, rate: 0, amount: 0 },
          ],
          subtotal: 0,
          tax: 18,
          total: 0,
          notes: "",
        });
      }

      setShowCreateForm(true);
    }
  }, []);

  const handleCreateInvoice = async (invoiceData) => {
    if (editingInvoice && editingInvoice._id) {
      await updateInvoice(editingInvoice._id, invoiceData);
    } else {
      await addInvoice(invoiceData);
    }
    setShowCreateForm(false);
    setEditingInvoice(null);
  };

  const handleInvoiceDelete = async (invoiceId) => {
    await deleteInvoice(invoiceId);
    setShowCreateForm(false);
    setEditingInvoice(null);
  };

  const handleStatusChange = async (invoiceId, newStatus) => {
    const invoice = invoices.find((inv) => inv._id === invoiceId);
    setProcessingInvoice(invoiceId);

    try {
      const success = await updateInvoiceStatus(invoiceId, newStatus);

      if (success && newStatus === "paid") {
        // Show success message
        const message = `Invoice ${invoice?.invoiceNumber} marked as paid.\nAmount: ₹${invoice?.total?.toLocaleString()}`;
        alert(message);
      }
    } catch (error) {
      alert("Failed to update invoice status. Please try again.");
    } finally {
      setProcessingInvoice(null);
    }
  };

  const handleViewInvoice = (invoice) => {
    // Mock view functionality - could open a modal or navigate to detail page
    alert(
      `Viewing invoice ${invoice.invoiceNumber}\nClient: ${invoice.clientName}\nAmount: ₹${invoice.total.toLocaleString()}`,
    );
  };

  const handleEditInvoice = (invoice) => {
    setEditingInvoice(invoice);
    setShowCreateForm(true);
  };

  const handleDownloadInvoice = (invoice) => {
    // Create a new window for PDF generation
    const printWindow = window.open("", "_blank");

    // Get current date for invoice generation
    const currentDate = new Date().toLocaleDateString();

    // Generate HTML content for PDF
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${invoice.invoiceNumber}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            color: #174143;
          }
          .invoice-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #427A76;
            padding-bottom: 20px;
          }
          .company-info h1 {
            color: #427A76;
            margin: 0;
            font-size: 28px;
          }
          .company-info p {
            margin: 5px 0;
            color: #427A76;
          }
          .invoice-details {
            text-align: right;
          }
          .invoice-details h2 {
            color: #174143;
            margin: 0;
            font-size: 24px;
          }
          .invoice-details p {
            margin: 5px 0;
          }
          .billing-section {
            display: flex;
            justify-content: space-between;
            margin: 30px 0;
          }
          .bill-to, .invoice-info {
            width: 45%;
          }
          .bill-to h3, .invoice-info h3 {
            color: #427A76;
            margin-bottom: 10px;
            font-size: 16px;
          }
          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin: 30px 0;
          }
          .items-table th {
            background-color: #427A76;
            color: #F5E5E1;
            padding: 12px;
            text-align: left;
            font-weight: 600;
          }
          .items-table td {
            padding: 12px;
            border-bottom: 1px solid #F5E5E1;
          }
          .items-table tr:nth-child(even) {
            background-color: #F5E5E1;
          }
          .totals-section {
            margin-top: 30px;
            text-align: right;
          }
          .totals-table {
            margin-left: auto;
            width: 300px;
          }
          .totals-table td {
            padding: 8px 12px;
            border-bottom: 1px solid #F5E5E1;
          }
          .total-row {
            font-weight: bold;
            font-size: 18px;
            background-color: #427A76;
            color: #F5E5E1;
          }
          .notes-section {
            margin-top: 40px;
            padding: 20px;
            background-color: #F5E5E1;
            border-radius: 8px;
          }
          .footer {
            margin-top: 40px;
            text-align: center;
            color: #427A76;
            font-size: 12px;
            border-top: 1px solid #F5E5E1;
            padding-top: 20px;
          }
          @media print {
            body { margin: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="invoice-header">
          <div class="company-info">
            <h1>InvoicePro</h1>
            <p>Professional Invoice Management</p>
            <p>Email: info@invoicepro.com</p>
            <p>Phone: +91 98765 43210</p>
          </div>
          <div class="invoice-details">
            <h2>INVOICE</h2>
            <p><strong>Invoice #:</strong> ${invoice.invoiceNumber}</p>
            <p><strong>Date:</strong> ${new Date(invoice.date).toLocaleDateString()}</p>
            <p><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</p>
          </div>
        </div>

        <div class="billing-section">
          <div class="bill-to">
            <h3>BILL TO:</h3>
            <p><strong>${invoice.clientName}</strong></p>
            <p>${invoice.clientEmail || "Email not provided"}</p>
            <p>${invoice.clientPhone || "Phone not provided"}</p>
          </div>
          <div class="invoice-info">
            <h3>INVOICE INFO:</h3>
            <p><strong>Status:</strong> <span style="color: ${invoice.status === "paid" ? "#427A76" : invoice.status === "pending" ? "#F9B487" : "#F9B487"}">${invoice.status?.toUpperCase()}</span></p>
            <p><strong>Payment Terms:</strong> Net 30</p>
            <p><strong>Currency:</strong> INR (₹)</p>
          </div>
        </div>

        <table class="items-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Quantity</th>
              <th>Rate</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            ${
              invoice.items
                ?.map(
                  (item) => `
              <tr>
                <td>${item.description || "Service"}</td>
                <td>${item.quantity || 1}</td>
                <td>₹${(item.rate || 0).toLocaleString()}</td>
                <td>₹${(item.amount || 0).toLocaleString()}</td>
              </tr>
            `,
                )
                .join("") ||
              `
              <tr>
                <td>Professional Services</td>
                <td>1</td>
                <td>₹${(invoice.total || 0).toLocaleString()}</td>
                <td>₹${(invoice.total || 0).toLocaleString()}</td>
              </tr>
            `
            }
          </tbody>
        </table>

        <div class="totals-section">
          <table class="totals-table">
            <tr>
              <td>Subtotal:</td>
              <td>₹${(invoice.subtotal || invoice.total || 0).toLocaleString()}</td>
            </tr>
            <tr>
              <td>Tax (${invoice.tax || 18}%):</td>
              <td>₹${(((invoice.subtotal || invoice.total || 0) * (invoice.tax || 18)) / 100).toLocaleString()}</td>
            </tr>
            <tr class="total-row">
              <td>Total:</td>
              <td>₹${(invoice.total || 0).toLocaleString()}</td>
            </tr>
          </table>
        </div>

        ${
          invoice.notes
            ? `
          <div class="notes-section">
            <h3>Notes:</h3>
            <p>${invoice.notes}</p>
          </div>
        `
            : ""
        }

        <div class="footer">
          <p>Thank you for your business!</p>
          <p>Generated on ${currentDate} | InvoicePro - Professional Invoice Management System</p>
        </div>

        <div class="no-print" style="margin-top: 30px; text-align: center;">
          <button onclick="window.print()" style="background: #427A76; color: #F5E5E1; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; margin-right: 10px;">Print PDF</button>
          <button onclick="window.close()" style="background: #427A76; color: #F5E5E1; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer;">Close</button>
        </div>
      </body>
      </html>
    `;

    // Write content to new window
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Focus the new window
    printWindow.focus();
  };

  const handleExportCSV = () => {
    // Prepare CSV data
    const csvHeaders = [
      "Invoice Number",
      "Client Name",
      "Date",
      "Due Date",
      "Status",
      "Subtotal",
      "Tax Rate",
      "Tax Amount",
      "Total Amount",
      "Notes",
    ];

    // Convert invoices to CSV rows (clean numeric values without symbols)
    const csvRows = filteredInvoices.map((invoice) => [
      invoice.invoiceNumber || "",
      invoice.clientName || "",
      new Date(invoice.date).toLocaleDateString(),
      new Date(invoice.dueDate).toLocaleDateString(),
      invoice.status || "",
      (invoice.subtotal || invoice.total || 0).toString(),
      (invoice.tax || 18).toString(),
      (
        ((invoice.subtotal || invoice.total || 0) * (invoice.tax || 18)) /
        100
      ).toFixed(2),
      (invoice.total || 0).toString(),
      (invoice.notes || "").replace(/"/g, '""'), // Escape quotes in notes
    ]);

    // Combine headers and rows
    const csvContent = [csvHeaders, ...csvRows]
      .map((row) => row.map((field) => `"${field}"`).join(","))
      .join("\n");

    // Create and download CSV file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    // Generate filename with current date
    const currentDate = new Date().toISOString().split("T")[0];
    link.href = url;
    link.download = `invoices-export-${currentDate}.csv`;

    // Trigger download
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    // Show success message
    alert(
      `CSV export complete.\n${filteredInvoices.length} invoices exported.\nFile: invoices-export-${currentDate}.csv`,
    );
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const clientName = invoice.clientName || "";
    const invoiceNumber = invoice.invoiceNumber || "";
    const matchesSearch =
      clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      filterStatus === "all" || invoice.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="page-content">
      {/* Invoice Statistics */}
      <div className="metrics-grid">
        <div className="metric-card green">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-rupee-sign"></i>
            </div>
            <div className="metric-value">
              ₹
              {invoices
                .filter((inv) => inv.status === "paid")
                .reduce((sum, inv) => sum + (inv.total || 0), 0)
                .toLocaleString()}
            </div>
            <div className="metric-label">Total Paid</div>
            <div className="metric-subtitle">
              {invoices.filter((inv) => inv.status === "paid").length} invoices
            </div>
          </div>
        </div>

        <div className="metric-card orange">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-clock"></i>
            </div>
            <div className="metric-value">
              ₹
              {invoices
                .filter((inv) => inv.status === "pending")
                .reduce((sum, inv) => sum + (inv.total || 0), 0)
                .toLocaleString()}
            </div>
            <div className="metric-label">Total Pending</div>
            <div className="metric-subtitle">
              {invoices.filter((inv) => inv.status === "pending").length}{" "}
              invoices
            </div>
          </div>
        </div>

        <div className="metric-card pink">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-exclamation-triangle"></i>
            </div>
            <div className="metric-value">
              ₹
              {invoices
                .filter((inv) => inv.status === "overdue")
                .reduce((sum, inv) => sum + (inv.total || 0), 0)
                .toLocaleString()}
            </div>
            <div className="metric-label">Total Overdue</div>
            <div className="metric-subtitle">
              {invoices.filter((inv) => inv.status === "overdue").length}{" "}
              invoices
            </div>
          </div>
        </div>

        <div className="metric-card blue">
          <div className="metric-content">
            <div className="metric-icon">
              <i className="fas fa-file-invoice"></i>
            </div>
            <div className="metric-value">{invoices.length}</div>
            <div className="metric-label">Total Invoices</div>
            <div className="metric-subtitle">
              Avg. ₹
              {Math.round(
                invoices.reduce((sum, inv) => sum + (inv.total || 0), 0) /
                  invoices.length || 0,
              ).toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* All Invoices Section */}
      <div className="card">
        <div
          className="card-header"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3>
            <i className="fas fa-file-invoice"></i> All Invoices
          </h3>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              className="btn-primary"
              onClick={() => setShowCreateForm(true)}
            >
              <i className="fas fa-plus"></i> Create New Invoice
            </button>
            <button className="btn-secondary" onClick={handleExportCSV}>
              <i className="fas fa-download"></i> Export CSV
            </button>
          </div>
        </div>
        <div className="card-body">
          {/* Search and Filters */}
          <div
            style={{
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div className="search-box" style={{ width: "300px" }}>
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search invoices or clients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div
              className="status-filters"
              style={{ display: "flex", gap: "10px" }}
            >
              <button
                className={`filter-btn ${filterStatus === "all" ? "active" : ""}`}
                onClick={() => setFilterStatus("all")}
              >
                All ({invoices.length})
              </button>
              <button
                className={`filter-btn ${filterStatus === "paid" ? "active" : ""}`}
                onClick={() => setFilterStatus("paid")}
              >
                Paid ({invoices.filter((i) => i && i.status === "paid").length})
              </button>
              <button
                className={`filter-btn ${filterStatus === "pending" ? "active" : ""}`}
                onClick={() => setFilterStatus("pending")}
              >
                Pending (
                {invoices.filter((i) => i && i.status === "pending").length})
              </button>
              <button
                className={`filter-btn ${filterStatus === "overdue" ? "active" : ""}`}
                onClick={() => setFilterStatus("overdue")}
              >
                Overdue (
                {invoices.filter((i) => i && i.status === "overdue").length})
              </button>
            </div>
          </div>

          {/* Invoices Table */}
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr key={invoice._id}>
                    <td className="invoice-id">{invoice.invoiceNumber}</td>
                    <td>{invoice.clientName || "N/A"}</td>
                    <td>
                      {invoice.date
                        ? new Date(invoice.date).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td>
                      {invoice.dueDate
                        ? new Date(invoice.dueDate).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td className="amount">
                      ₹{(invoice.total || 0).toLocaleString()}
                    </td>
                    <td>
                      <span className={`status ${invoice.status}`}>
                        {invoice.status}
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
                        <button
                          className="action-btn edit"
                          title="Edit Invoice"
                          onClick={() => handleEditInvoice(invoice)}
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                        <button
                          className="action-btn download"
                          title="Download PDF"
                          onClick={() => handleDownloadInvoice(invoice)}
                        >
                          <i className="fas fa-download"></i>
                        </button>
                        {invoice.status !== "paid" && (
                          <button
                            className={`action-btn paid ${processingInvoice === invoice._id ? "btn-loading" : ""}`}
                            title="Mark as Paid"
                            onClick={() =>
                              handleStatusChange(invoice._id, "paid")
                            }
                            disabled={processingInvoice === invoice._id}
                          >
                            {processingInvoice === invoice._id ? (
                              <i className="fas fa-spinner fa-spin"></i>
                            ) : (
                              <i className="fas fa-check"></i>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredInvoices.length === 0 && (
            <div className="empty-state">
              <i className="fas fa-file-invoice"></i>
              <h3>No invoices found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="summary-stats">
        <div className="stat-item">
          <span className="stat-label">Total Invoices:</span>
          <span className="stat-value">{filteredInvoices.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Total Amount:</span>
          <span className="stat-value">
            ₹
            {filteredInvoices
              .reduce((sum, inv) => sum + (inv.total || 0), 0)
              .toLocaleString()}
          </span>
        </div>
      </div>

      {/* Create/Edit Invoice Form Modal */}
      {showCreateForm && (
        <CreateInvoiceForm
          invoice={editingInvoice}
          clients={clients}
          onSubmit={handleCreateInvoice}
          onCancel={() => {
            setShowCreateForm(false);
            setEditingInvoice(null);
          }}
          onDelete={handleInvoiceDelete}
        />
      )}
    </div>
  );
};

export default Invoices;
