import React, { useState } from "react";
import { useProducts } from "../../contexts/ProductContext";
import ProductForm from "../forms/ProductForm";

const Products = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const { products, addProduct, updateProduct, deleteProduct } = useProducts();

  const categories = ["all", ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getCategoryColor = (category) => {
    const colors = {
      Development: "var(--primary)",
      Design: "var(--secondary)",
      Marketing: "var(--success)",
      Content: "var(--warning)",
      Consulting: "var(--info)",
      Software: "var(--primary)",
      Hardware: "var(--dark)",
      Service: "var(--success)",
      Other: "var(--gray)",
    };
    return colors[category] || "var(--gray)";
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowProductForm(true);
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };
  const handleProductSubmit = async (productData) => {
    if (editingProduct) {
      await updateProduct(editingProduct._id, productData);
    } else {
      await addProduct(productData);
    }
    setShowProductForm(false);
    setEditingProduct(null);
  };

  const handleProductDelete = async (productId) => {
    await deleteProduct(productId);
    setShowProductForm(false);
    setEditingProduct(null);
  };

  const handleProductCancel = () => {
    setShowProductForm(false);
    setEditingProduct(null);
  };

  return (
    <div className="page-content">
      {/* Products Management */}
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
            <i className="fas fa-box"></i> Products & Services
          </h3>
          <button className="btn-primary" onClick={handleAddProduct}>
            <i className="fas fa-plus"></i> Add New Product
          </button>
        </div>
        <div className="card-body">
          {/* Search and Filters */}
          <div
            style={{
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "15px",
            }}
          >
            <div className="search-box" style={{ width: "300px" }}>
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search products and services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div
              className="category-filters"
              style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}
            >
              {categories.map((category) => (
                <button
                  key={category}
                  className={`filter-btn ${categoryFilter === category ? "active" : ""}`}
                  onClick={() => setCategoryFilter(category)}
                >
                  {category === "all" ? "All Categories" : category}(
                  {category === "all"
                    ? products.length
                    : products.filter((p) => p.category === category).length}
                  )
                </button>
              ))}
            </div>
          </div>

          {/* Products Table View */}
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product/Service</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Unit</th>
                  <th>Times Used</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="product-cell">
                        <div className="product-name">{product.name}</div>
                        <div className="product-desc">
                          {product.description}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className="category-badge"
                        style={{
                          backgroundColor: getCategoryColor(product.category),
                        }}
                      >
                        {product.category}
                      </span>
                    </td>
                    <td className="price">₹{product.price.toFixed(2)}</td>
                    <td>{product.unit}</td>
                    <td>{product.timesUsed}</td>
                    <td>
                      <span
                        className={`status ${product.inStock ? "active" : "inactive"}`}
                      >
                        {product.inStock ? "Available" : "Unavailable"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-btn view"
                          title="View Product"
                          onClick={() =>
                            alert(
                              `Product: ${product.name}\nPrice: ₹${product.price}\nCategory: ${product.category}\nDescription: ${product.description}`,
                            )
                          }
                        >
                          <i className="fas fa-eye"></i>
                        </button>
                        <button
                          className="action-btn edit"
                          title="Edit Product"
                          onClick={() => handleEditProduct(product)}
                        >
                          <i className="fas fa-edit"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredProducts.length === 0 && (
            <div className="empty-state">
              <i className="fas fa-box"></i>
              <h3>No products found</h3>
              <p>
                Try adjusting your search or filter criteria, or add a new
                product
              </p>
              <button className="btn-primary" onClick={handleAddProduct}>
                <i className="fas fa-plus"></i> Add Your First Product
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="summary-stats">
        <div className="stat-item">
          <span className="stat-label">Total Products:</span>
          <span className="stat-value">{filteredProducts.length}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Available:</span>
          <span className="stat-value">
            {filteredProducts.filter((p) => p.inStock).length}
          </span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Average Price:</span>
          <span className="stat-value">
            ₹
            {(
              filteredProducts.reduce((sum, p) => sum + p.price, 0) /
                filteredProducts.length || 0
            ).toFixed(2)}
          </span>
        </div>
      </div>

      {/* Product Form Modal */}
      {showProductForm && (
        <ProductForm
          product={editingProduct}
          onSubmit={handleProductSubmit}
          onCancel={handleProductCancel}
          onDelete={handleProductDelete}
        />
      )}
    </div>
  );
};

export default Products;
