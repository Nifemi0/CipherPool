import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Interface for the Window object to support Octra/Ethereum injection
declare global {
    interface Window {
        octra?: any;
        ethereum?: any;
    }
}

interface WalletContextType {
    address: string | null;
    isConnecting: boolean;
    balance: string | null;
    chainId: string | null;
    connect: () => Promise<void>;
    disconnect: () => void;
    signMessage: (message: string) => Promise<string>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [address, setAddress] = useState<string | null>(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [balance, setBalance] = useState<string | null>(null);
    const [chainId, setChainId] = useState<string | null>(null);

    // Check for existing connection on mount
    useEffect(() => {
        const checkConnection = async () => {
            if (window.octra?.isConnected) {
                // Real Octra logic would go here
            } else {
                // Check local storage for simulation
                const savedAddr = localStorage.getItem('cipher_pool_wallet');
                if (savedAddr) {
                    setAddress(savedAddr);
                    setBalance("154.20"); // Mock balance
                }
            }
        };
        checkConnection();
    }, []);

    const connect = async () => {
        setIsConnecting(true);
        try {
            // Priority 1: Try real Octra wallet
            if (window.octra) {
                const accounts = await window.octra.request({ method: 'eth_requestAccounts' });
                setAddress(accounts[0]);
                setChainId(await window.octra.request({ method: 'eth_chainId' }));
            }
            // Priority 2: Simulate for Dev/Demo
            else {
                await new Promise(resolve => setTimeout(resolve, 800)); // Simulate artificial delay
                // Generate a consistent mock address or use formatted random one
                const mockAddr = "0x71C7...F92A";
                setAddress(mockAddr);
                setBalance("1000.00");
                localStorage.setItem('cipher_pool_wallet', mockAddr);
            }
        } catch (error) {
            console.error("Wallet connection failed:", error);
        } finally {
            setIsConnecting(false);
        }
    };

    const disconnect = () => {
        setAddress(null);
        setBalance(null);
        localStorage.removeItem('cipher_pool_wallet');
    };

    const signMessage = async (message: string): Promise<string> => {
        // Simulation of signing
        return new Promise(resolve => setTimeout(() => resolve(`0xSigned_${btoa(message).substring(0, 10)}...`), 500));
    };

    return (
        <WalletContext.Provider value={{ address, isConnecting, balance, chainId, connect, disconnect, signMessage }}>
            {children}
        </WalletContext.Provider>
    );
};

export const useWallet = () => {
    const context = useContext(WalletContext);
    if (context === undefined) {
        throw new Error('useWallet must be used within a WalletProvider');
    }
    return context;
};
