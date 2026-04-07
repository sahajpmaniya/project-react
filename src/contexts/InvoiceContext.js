import React, { createContext, useContext, useState, useEffect } from 'react';
import { invoicesAPI } from '../services/api';

const InvoiceContext = createContext();

export const useInvoices = () => {
    const context = useContext(InvoiceContext);
    if (!context) {
        throw new Error('useInvoices must be used within an InvoiceProvider');
    }
    return context;
};

export const InvoiceProvider = ({ children }) => {
    const [invoices, setInvoices] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadInvoices();
    }, []);

    const loadInvoices = async () => {
        try {
            const response = await invoicesAPI.getAll();
            if (response.success) {
                setInvoices(response.invoices);
            } else {
                setInvoices([]);
            }
        } catch {
            setInvoices([]);
        } finally {
            setIsLoading(false);
        }
    };

    const addInvoice = async (invoiceData) => {
        try {
            const response = await invoicesAPI.create(invoiceData);
            if (response.success) {
                setInvoices(prev => [...prev, response.invoice]);
                return response.invoice;
            }
            return null;
        } catch {
            return null;
        }
    };

    const updateInvoice = async (invoiceId, invoiceData) => {
        try {
            const response = await invoicesAPI.update(invoiceId, invoiceData);
            if (response.success) {
                setInvoices(prev => prev.map(invoice =>
                    invoice._id === invoiceId ? response.invoice : invoice
                ));
                return response.invoice;
            }
            return null;
        } catch {
            return null;
        }
    };

    const updateInvoiceStatus = async (invoiceId, status) => {
        try {
            const response = await invoicesAPI.updateStatus(invoiceId, status);
            if (response.success) {
                setInvoices(prev => prev.map(invoice =>
                    invoice._id === invoiceId ? response.invoice : invoice
                ));
                return response.invoice;
            }
            return null;
        } catch {
            return null;
        }
    };

    const deleteInvoice = async (invoiceId) => {
        try {
            const response = await invoicesAPI.delete(invoiceId);
            if (response.success) {
                setInvoices(prev => prev.filter(invoice => invoice._id !== invoiceId));
                return true;
            }
            return false;
        } catch {
            return false;
        }
    };

    const getInvoiceById = (invoiceId) => {
        return invoices.find(invoice => invoice._id === invoiceId);
    };

    const value = {
        invoices,
        isLoading,
        addInvoice,
        updateInvoice,
        updateInvoiceStatus,
        deleteInvoice,
        getInvoiceById,
        loadInvoices
    };

    return (
        <InvoiceContext.Provider value={value}>
            {children}
        </InvoiceContext.Provider>
    );
};