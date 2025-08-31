import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';
import { finalABI, CONTRACT_CONFIG } from '../contractABI';
import { useToast } from '@/hooks/use-toast';

interface WalletContextType {
  isConnected: boolean;
  walletAddress: string | null;
  balance: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  getContract: () => Promise<ethers.Contract>;
  refreshBalance: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const { toast } = useToast();

  const getContract = async (): Promise<ethers.Contract> => {
    const { ethereum } = window as typeof window & { ethereum?: any };
    if (!ethereum) {
      throw new Error("Ethereum provider not found. Please install MetaMask or another wallet.");
    }
    const provider = new ethers.BrowserProvider(ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_CONFIG.contractAddress, finalABI, signer);
  };

  const refreshBalance = async () => {
    if (!walletAddress) return;
    
    try {
      const { ethereum } = window as typeof window & { ethereum?: any };
      const provider = new ethers.BrowserProvider(ethereum);
      const balanceWei = await provider.getBalance(walletAddress);
      const balanceEth = ethers.formatEther(balanceWei);
      setBalance(parseFloat(balanceEth).toFixed(4));
    } catch (error) {
      console.error('Error fetching balance:', error);
      setBalance(null);
    }
  };

  const connectWallet = async () => {
    try {
      const { ethereum } = window as typeof window & { ethereum?: any };
      
      if (!ethereum) {
        toast({
          title: "MetaMask Not Found",
          description: "Please install MetaMask to use this app",
          variant: "destructive"
        });
        return;
      }

      // Check if already connected
      const accounts = await ethereum.request({ method: 'eth_accounts' });
      if (accounts.length > 0) {
        const address = accounts[0];
        setWalletAddress(address);
        setIsConnected(true);
        
        // Fetch initial balance
        try {
          const provider = new ethers.BrowserProvider(ethereum);
          const balanceWei = await provider.getBalance(address);
          const balanceEth = ethers.formatEther(balanceWei);
          setBalance(parseFloat(balanceEth).toFixed(4));
        } catch (error) {
          console.error('Error fetching initial balance:', error);
          setBalance(null);
        }
        
        toast({
          title: "Wallet Connected!",
          description: `Connected to ${address.slice(0, 6)}...${address.slice(-4)}`,
        });

        // Set up event listeners
        setupEventListeners(ethereum);
        return;
      }

      // Request account access
      const newAccounts = await ethereum.request({ method: 'eth_requestAccounts' });
      
      if (newAccounts.length > 0) {
        const address = newAccounts[0];
        setWalletAddress(address);
        setIsConnected(true);
        
        // Fetch initial balance
        try {
          const provider = new ethers.BrowserProvider(ethereum);
          const balanceWei = await provider.getBalance(address);
          const balanceEth = ethers.formatEther(balanceWei);
          setBalance(parseFloat(balanceEth).toFixed(4));
        } catch (error) {
          console.error('Error fetching initial balance:', error);
          setBalance(null);
        }
        
        toast({
          title: "Wallet Connected!",
          description: `Connected to ${address.slice(0, 6)}...${address.slice(-4)}`,
        });

        // Set up event listeners
        setupEventListeners(ethereum);
      }
    } catch (error: any) {
      console.error('Error connecting wallet:', error);
      
      let errorMessage = "Failed to connect wallet. Please try again.";
      if (error.code === 4001) {
        errorMessage = "User rejected the connection request.";
      } else if (error.code === -32002) {
        errorMessage = "Please check MetaMask - connection request is pending.";
      }
      
      toast({
        title: "Connection Failed",
        description: errorMessage,
        variant: "destructive"
      });
    }
  };

  const setupEventListeners = (ethereum: any) => {
    // Listen for account changes
    ethereum.on('accountsChanged', (newAccounts: string[]) => {
      if (newAccounts.length === 0) {
        disconnectWallet();
      } else {
        setWalletAddress(newAccounts[0]);
        // Refresh balance for new account
        setTimeout(() => refreshBalance(), 100);
      }
    });

    // Listen for chain changes
    ethereum.on('chainChanged', () => {
      toast({
        title: "Network Changed",
        description: "Please refresh the page to continue",
      });
      setTimeout(() => window.location.reload(), 2000);
    });

    // Listen for disconnect
    ethereum.on('disconnect', () => {
      disconnectWallet();
    });
  };

  const disconnectWallet = () => {
    setIsConnected(false);
    setWalletAddress(null);
    setBalance(null);
    toast({
      title: "Wallet Disconnected",
      description: "Your wallet has been disconnected",
    });
  };

  // Check if wallet is already connected on mount
  useEffect(() => {
    const checkConnection = async () => {
      const { ethereum } = window as typeof window & { ethereum?: any };
      if (ethereum) {
        try {
          const accounts = await ethereum.request({ method: 'eth_accounts' });
          if (accounts.length > 0) {
            const address = accounts[0];
            setWalletAddress(address);
            setIsConnected(true);
            
            // Fetch initial balance
            try {
              const provider = new ethers.BrowserProvider(ethereum);
              const balanceWei = await provider.getBalance(address);
              const balanceEth = ethers.formatEther(balanceWei);
              setBalance(parseFloat(balanceEth).toFixed(4));
            } catch (error) {
              console.error('Error fetching initial balance:', error);
              setBalance(null);
            }
            
            // Set up event listeners
            setupEventListeners(ethereum);
          }
        } catch (error) {
          console.error('Error checking wallet connection:', error);
        }
      }
    };

    checkConnection();
  }, []);

  const value: WalletContextType = {
    isConnected,
    walletAddress,
    balance,
    connectWallet,
    disconnectWallet,
    getContract,
    refreshBalance,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
