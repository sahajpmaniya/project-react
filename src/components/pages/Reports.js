import { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Line, Doughnut } from "react-chartjs-2";
import { useInvoices } from "../../contexts/InvoiceContext";
import { useClients } from "../../contexts/ClientContext";
import { useProducts } from "../../contexts/ProductContext";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

const getStartDate = (dateRange) => {
  const now = new Date();
  const ranges = {
    last7days: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
    last30days: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
    last3months: new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000),
    last6months: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000),
    lastyear: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000),
    alltime: new Date(0),
  };
  return ranges[dateRange] || ranges.last30days;
};

const DATE_RANGE_OPTIONS = [
  { value: "last7days", label: "Last 7 Days" },
  { value: "last30days", label: "Last 30 Days" },
  { value: "last3months", label: "Last 3 Months" },
  { value: "last6months", label: "Last 6 Months" },
  { value: "lastyear", label: "Last Year" },
  { value: "alltime", label: "All Time" },
];

const Reports = () => {
  const [dateRange, setDateRange] = useState("alltime");

  const { invoices } = useInvoices();
  const { clients } = useClients();
  const { products } = useProducts();

  // Filter invoices by date range
  const filteredInvoices = useMemo(() => {
    const startDate = getStartDate(dateRange);
    return invoices.filter((invoice) => new Date(invoice.date) >= startDate);
  }, [invoices, dateRange]);

  // Calculate report data
  const reportData = useMemo(() => {
    const totalRevenue = filteredInvoices.reduce(
      (sum, inv) => sum + (inv.total || 0), 0,
    );
    const totalInvoices = filteredInvoices.length;
    const paidInvoices = filteredInvoices.filter((inv) => inv.status === "paid").length;
    const pendingInvoices = filteredInvoices.filter((inv) => inv.status === "pending").length;
    const overdueInvoices = filteredInvoices.filter((inv) => inv.status === "overdue").length;
    const cancelledInvoices = filteredInvoices.filter((inv) => inv.status === "cancelled").length;
    const averageInvoiceValue = totalInvoices > 0 ? totalRevenue / totalInvoices : 0;
    const collectionRate = totalInvoices > 0 ? (paidInvoices / totalInvoices) * 100 : 0;

    // Monthly revenue data — sorted chronologically
    const monthlyMap = {};
    filteredInvoices.forEach((invoice) => {
      const d = new Date(invoice.date);
      // key for sorting: YYYY-MM, label for display: Mon YYYY
      const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      if (!monthlyMap[sortKey]) monthlyMap[sortKey] = { label, revenue: 0, paid: 0 };
      monthlyMap[sortKey].revenue += invoice.total || 0;
      if (invoice.status === "paid") monthlyMap[sortKey].paid += invoice.total || 0;
    });
    const monthlyData = Object.entries(monthlyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);

    // Top clients by revenue — with real invoice count
    const clientMap = {};
    filteredInvoices.forEach((invoice) => {
      const name = invoice.clientName || "Unknown";
      if (!clientMap[name]) clientMap[name] = { revenue: 0, count: 0 };
      clientMap[name].revenue += invoice.total || 0;
      clientMap[name].count += 1;
    });
    const topClients = Object.entries(clientMap)
      .sort(([, a], [, b]) => b.revenue - a.revenue)
      .slice(0, 5)
      .map(([name, data]) => ({ name, revenue: data.revenue, count: data.count }));

    // Product performance
    const productData = {};
    products.forEach((product) => {
      productData[product._id] = {
        name: product.name,
        quantity: 0,
        revenue: 0,
        basePrice: product.price || 0,
      };
    });

    filteredInvoices.forEach((invoice) => {
      invoice.items?.forEach((item) => {
        const pid = item.productId?._id || item.productId;
        if (pid && productData[pid]) {
          productData[pid].quantity += item.quantity || 0;
          productData[pid].revenue += item.amount || 0;
        } else {
          // item without a linked product — group by description
          const key = `desc_${item.description}`;
          if (!productData[key]) {
            productData[key] = { name: item.description || "Other", quantity: 0, revenue: 0, basePrice: item.rate || 0 };
          }
          productData[key].quantity += item.quantity || 0;
          productData[key].revenue += item.amount || 0;
        }
      });
    });

    const servicePerformance = Object.values(productData)
      .filter((p) => p.quantity > 0 || p.revenue > 0)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    return {
      overview: {
        totalRevenue, totalInvoices, paidInvoices, pendingInvoices,
        overdueInvoices, cancelledInvoices, averageInvoiceValue, collectionRate,
      },
      monthlyData,
      topClients,
      servicePerformance,
    };
  }, [filteredInvoices, products]);

  // Chart options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ₹${ctx.parsed.y?.toLocaleString() ?? ctx.parsed.toLocaleString()}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (v) => `₹${Number(v).toLocaleString()}`,
        },
      },
    },
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { position: "right" },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.label}: ${ctx.parsed} invoices`,
        },
      },
    },
  };

  // Revenue trend chart
  const revenueChartData = {
    labels: reportData.monthlyData.map((m) => m.label),
    datasets: [
      {
        label: "Total Revenue (₹)",
        data: reportData.monthlyData.map((m) => m.revenue),
        backgroundColor: "rgba(66, 122, 118, 0.2)",
        borderColor: "rgba(66, 122, 118, 1)",
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "rgba(66, 122, 118, 1)",
        pointRadius: 4,
      },
      {
        label: "Paid Revenue (₹)",
        data: reportData.monthlyData.map((m) => m.paid),
        backgroundColor: "rgba(23, 65, 67, 0.1)",
        borderColor: "rgba(23, 65, 67, 0.8)",
        borderWidth: 2,
        fill: false,
        tension: 0.4,
        borderDash: [5, 5],
        pointBackgroundColor: "rgba(23, 65, 67, 0.8)",
        pointRadius: 4,
      },
    ],
  };

  // Payment status doughnut — distinct colors
  const statusChartData = {
    labels: ["Paid", "Pending", "Overdue", "Cancelled"],
    datasets: [
      {
        data: [
          reportData.overview.paidInvoices,
          reportData.overview.pendingInvoices,
          reportData.overview.overdueInvoices,
          reportData.overview.cancelledInvoices,
        ],
        backgroundColor: [
          "rgba(66, 122, 118, 0.85)",   // teal — paid
          "rgba(249, 180, 135, 0.85)",  // orange — pending
          "rgba(220, 80, 80, 0.85)",    // red — overdue
          "rgba(160, 160, 160, 0.85)",  // grey — cancelled
        ],
        borderColor: [
          "rgba(66, 122, 118, 1)",
          "rgba(249, 180, 135, 1)",
          "rgba(220, 80, 80, 1)",
          "rgba(160, 160, 160, 1)",
        ],
        borderWidth: 2,
      },
    ],
  };

  const paidAmount = filteredInvoices
    .filter((inv) => inv.status === "paid")
    .reduce((sum, inv) => sum + (inv.total || 0), 0);

  const pendingAmount = filteredInvoices
    .filter((inv) => inv.status === "pending")
    .reduce((sum, inv) => sum + (inv.total || 0), 0);

  return (
    <div className="page-content">
      {/* Hero Section */}
      <div className="hero-section" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <h1 style={{ margin: 0 }}>
            <i className="fas fa-chart-line"></i> Business Analytics
          </h1>
          <p style={{ margin: "8px 0 0" }}>Comprehensive insights into your business performance</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <label style={{ color: "#f5e5e1", fontSize: "14px", fontWeight: 600 }}>Date Range:</label>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            style={{
              padding: "8px 14px",
              borderRadius: "8px",
              border: "1.5px solid rgba(245,229,225,0.5)",
              background: "rgba(245,229,225,0.15)",
              color: "#f5e5e1",
              fontSize: "14px",
              cursor: "pointer",
              outline: "none",
            }}
          >
            {DATE_RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} style={{ background: "#427a76", color: "#f5e5e1" }}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card blue">
          <div className="metric-content">
            <div className="metric-icon"><i className="fas fa-rupee-sign"></i></div>
            <div className="metric-value">₹{reportData.overview.totalRevenue.toLocaleString()}</div>
            <div className="metric-label">Total Revenue</div>
            <div className="metric-subtitle">{reportData.overview.totalInvoices} invoices</div>
          </div>
        </div>

        <div className="metric-card green">
          <div className="metric-content">
            <div className="metric-icon"><i className="fas fa-check-circle"></i></div>
            <div className="metric-value">₹{paidAmount.toLocaleString()}</div>
            <div className="metric-label">Paid Amount</div>
            <div className="metric-subtitle">{reportData.overview.paidInvoices} paid invoices</div>
          </div>
        </div>

        <div className="metric-card orange">
          <div className="metric-content">
            <div className="metric-icon"><i className="fas fa-clock"></i></div>
            <div className="metric-value">₹{pendingAmount.toLocaleString()}</div>
            <div className="metric-label">Pending Amount</div>
            <div className="metric-subtitle">{reportData.overview.pendingInvoices} invoices pending</div>
          </div>
        </div>

        <div className="metric-card pink">
          <div className="metric-content">
            <div className="metric-icon"><i className="fas fa-users"></i></div>
            <div className="metric-value">{clients.length}</div>
            <div className="metric-label">Total Customers</div>
            <div className="metric-subtitle">
              {reportData.overview.collectionRate.toFixed(1)}% collection rate
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="charts-row">
        {/* Revenue Trend */}
        <div className="card">
          <div className="card-header">
            <h3><i className="fas fa-chart-line"></i> Revenue Trend</h3>
          </div>
          <div className="card-body">
            {reportData.monthlyData.length > 0 ? (
              <Line data={revenueChartData} options={chartOptions} />
            ) : (
              <div className="empty-state">
                <i className="fas fa-chart-line"></i>
                <h3>No revenue data</h3>
                <p>No invoices found for the selected period. Try "All Time".</p>
              </div>
            )}
          </div>
        </div>

        {/* Payment Status Doughnut */}
        <div className="card">
          <div className="card-header">
            <h3><i className="fas fa-chart-pie"></i> Payment Status</h3>
          </div>
          <div className="card-body" style={{ flexDirection: "column", justifyContent: "center" }}>
            {reportData.overview.totalInvoices > 0 ? (
              <>
                <div className="doughnut-wrapper">
                  <Doughnut data={statusChartData} options={pieOptions} />
                </div>
                <div style={{ display: "flex", justifyContent: "center", gap: "16px", marginTop: "16px", flexWrap: "wrap" }}>
                  {[
                    { label: "Paid", count: reportData.overview.paidInvoices, color: "#427a76" },
                    { label: "Pending", count: reportData.overview.pendingInvoices, color: "#f9b487" },
                    { label: "Overdue", count: reportData.overview.overdueInvoices, color: "#dc5050" },
                    { label: "Cancelled", count: reportData.overview.cancelledInvoices, color: "#a0a0a0" },
                  ].map(({ label, count, color }) => (
                    <div key={label} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px" }}>
                      <span style={{ width: 12, height: 12, borderRadius: "50%", background: color, display: "inline-block" }} />
                      <span style={{ color: "#174143" }}>{label}: <strong>{count}</strong></span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state">
                <i className="fas fa-chart-pie"></i>
                <h3>No invoice data</h3>
                <p>Create invoices to see payment status breakdown</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Performance Row */}
      <div className="charts-row">
        {/* Top Customers */}
        <div className="card">
          <div className="card-header">
            <h3><i className="fas fa-trophy"></i> Top Performing Customers</h3>
          </div>
          <div className="card-body" style={{ height: "auto", display: "block" }}>
            {reportData.topClients.length > 0 ? (
              <div className="top-customers">
                {reportData.topClients.map((client, index) => (
                  <div key={client.name} className="customer-item">
                    <div className="customer-rank">{index + 1}</div>
                    <div className="customer-info">
                      <h4>{client.name}</h4>
                      <p>{client.count} invoice{client.count !== 1 ? "s" : ""}</p>
                    </div>
                    <div className="customer-revenue">
                      <span className="revenue-amount">₹{client.revenue.toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <i className="fas fa-users"></i>
                <h3>No customer data</h3>
                <p>Add customers and create invoices to see top performers</p>
              </div>
            )}
          </div>
        </div>

        {/* Best Selling Products */}
        <div className="card">
          <div className="card-header">
            <h3><i className="fas fa-star"></i> Best Selling Products</h3>
          </div>
          <div className="card-body" style={{ height: "auto", display: "block" }}>
            {reportData.servicePerformance.length > 0 ? (
              <div className="top-products">
                {reportData.servicePerformance.map((item) => (
                  <div key={item.name} className="product-item">
                    <div className="product-info">
                      <h4>{item.name}</h4>
                      <p>{item.quantity} unit{item.quantity !== 1 ? "s" : ""} sold</p>
                    </div>
                    <div className="product-stats">
                      <span className="units-sold">₹{item.revenue.toLocaleString()}</span>
                      <span className="unit-count">
                        ₹{item.quantity > 0 ? Math.round(item.revenue / item.quantity).toLocaleString() : item.basePrice.toLocaleString()} / unit
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <i className="fas fa-box"></i>
                <h3>No product sales yet</h3>
                <p>
                  {products.length === 0
                    ? "Add products to your catalog first"
                    : "Create invoices with products to see best sellers"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
