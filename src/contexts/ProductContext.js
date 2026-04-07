import React, { createContext, useContext, useState, useEffect } from 'react';
import { productsAPI } from '../services/api';

const ProductContext = createContext();

export const useProducts = () => {
    const context = useContext(ProductContext);
    if (!context) {
        throw new Error('useProducts must be used within a ProductProvider');
    }
    return context;
};

export const ProductProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            const response = await productsAPI.getAll();
            if (response.success) {
                setProducts(response.products);
            } else {
                setProducts([]);
            }
        } catch {
            setProducts([]);
        } finally {
            setIsLoading(false);
        }
    };

    const addProduct = async (productData) => {
        try {
            const response = await productsAPI.create(productData);
            if (response.success) {
                setProducts(prev => [...prev, response.product]);
                return response.product;
            }
            return null;
        } catch {
            return null;
        }
    };

    const updateProduct = async (productId, productData) => {
        try {
            const response = await productsAPI.update(productId, productData);
            if (response.success) {
                setProducts(prev => prev.map(product =>
                    product._id === productId ? response.product : product
                ));
                return response.product;
            }
            return null;
        } catch {
            return null;
        }
    };

    const deleteProduct = async (productId) => {
        try {
            const response = await productsAPI.delete(productId);
            if (response.success) {
                setProducts(prev => prev.filter(product => product._id !== productId));
                return true;
            }
            return false;
        } catch {
            return false;
        }
    };

    const incrementProductUsage = async (productId) => {
        try {
            const response = await productsAPI.incrementUsage(productId);
            if (response.success) {
                setProducts(prev => prev.map(product =>
                    product._id === productId ? response.product : product
                ));
                return response.product;
            }
        } catch {
            // silent
        }
    };

    const getProductById = (productId) => {
        return products.find(product => product._id === productId);
    };

    const getAvailableProducts = () => {
        return products.filter(product => product.inStock);
    };

    const value = {
        products,
        isLoading,
        addProduct,
        updateProduct,
        deleteProduct,
        incrementProductUsage,
        getProductById,
        getAvailableProducts,
        loadProducts
    };

    return (
        <ProductContext.Provider value={value}>
            {children}
        </ProductContext.Provider>
    );
};