import React, { createContext, useContext, useState, useEffect } from 'react';
import { clientsAPI } from '../services/api';

const ClientContext = createContext();

export const useClients = () => {
    const context = useContext(ClientContext);
    if (!context) {
        throw new Error('useClients must be used within a ClientProvider');
    }
    return context;
};

export const ClientProvider = ({ children }) => {
    const [clients, setClients] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadClients();
    }, []);

    const loadClients = async () => {
        try {
            const response = await clientsAPI.getAll();
            if (response.success) {
                setClients(response.clients);
            } else {
                setClients([]);
            }
        } catch {
            setClients([]);
        } finally {
            setIsLoading(false);
        }
    };

    const addClient = async (clientData) => {
        try {
            const response = await clientsAPI.create(clientData);
            if (response.success) {
                setClients(prev => [...prev, response.client]);
                return response.client;
            }
            return null;
        } catch {
            return null;
        }
    };

    const updateClient = async (clientId, clientData) => {
        try {
            const response = await clientsAPI.update(clientId, clientData);
            if (response.success) {
                setClients(prev => prev.map(client =>
                    client._id === clientId ? response.client : client
                ));
                return response.client;
            }
            return null;
        } catch {
            return null;
        }
    };

    const deleteClient = async (clientId) => {
        try {
            const response = await clientsAPI.delete(clientId);
            if (response.success) {
                setClients(prev => prev.filter(client => client._id !== clientId));
                return true;
            }
            return false;
        } catch {
            return false;
        }
    };

    const getClientById = (clientId) => {
        return clients.find(client => client._id === clientId);
    };

    const value = {
        clients,
        isLoading,
        addClient,
        updateClient,
        deleteClient,
        getClientById,
        loadClients
    };

    return (
        <ClientContext.Provider value={value}>
            {children}
        </ClientContext.Provider>
    );
};