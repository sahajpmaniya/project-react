import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";

const Layout = ({ children }) => {
  const { logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  const getPageTitle = (path) => {
    const titles = {
      "/dashboard": "Dashboard",
      "/invoices": "Invoices",
      "/clients": "Customers",
      "/products": "Products",
      "/reports": "Reports",
      "/settings": "Settings",
    };
    return titles[path] || "Dashboard";
  };

  const isActivePage = (path) => {
    return location.pathname === path;
  };

  return (
    <div className="invoice-dashboard">
      {/* Mobile Menu Toggle */}
      <div className="mobile-menu-toggle" onClick={toggleSidebar}>
        <i className="fas fa-bars"></i>
      </div>

      {/* Sidebar */}
      <div className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="logo">
          <h1>InvoicePro</h1>
          <span>Professional Invoicing</span>
        </div>
        <ul className="nav-menu">
          <li>
            <button
              type="button"
              className={isActivePage("/dashboard") ? "active" : ""}
              onClick={() => {
                navigate("/dashboard");
                closeSidebar();
              }}
            >
              <i className="fas fa-home"></i> <span>Dashboard</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={isActivePage("/invoices") ? "active" : ""}
              onClick={() => {
                navigate("/invoices");
                closeSidebar();
              }}
            >
              <i className="fas fa-file-invoice"></i> <span>Invoices</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={isActivePage("/clients") ? "active" : ""}
              onClick={() => {
                navigate("/clients");
                closeSidebar();
              }}
            >
              <i className="fas fa-users"></i> <span>Customers</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={isActivePage("/products") ? "active" : ""}
              onClick={() => {
                navigate("/products");
                closeSidebar();
              }}
            >
              <i className="fas fa-box"></i> <span>Products</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={isActivePage("/reports") ? "active" : ""}
              onClick={() => {
                navigate("/reports");
                closeSidebar();
              }}
            >
              <i className="fas fa-chart-line"></i> <span>Analytics</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className={isActivePage("/settings") ? "active" : ""}
              onClick={() => {
                navigate("/settings");
                closeSidebar();
              }}
            >
              <i className="fas fa-cog"></i> <span>Settings</span>
            </button>
          </li>
          <li>
            <button type="button" onClick={logout}>
              <i className="fas fa-sign-out-alt"></i> <span>Logout</span>
            </button>
          </li>
        </ul>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <div className="header">
          <div className="welcome">
            <h2>{getPageTitle(location.pathname)}</h2>
            <p>Professional Invoice Management System</p>
          </div>
        </div>

        {/* Page Content */}
        {children}
      </div>
    </div>
  );
};

export default Layout;
