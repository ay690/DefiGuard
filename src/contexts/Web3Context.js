import React, { createContext, useContext, useEffect, useCallback, useRef } from 'react';
import Web3 from 'web3';
import { useDispatch, useSelector } from 'react-redux';
import {
  connectWalletStart,
  connectWalletSuccess,
  connectWalletFailure,
  updateBalance,
  disconnectWallet,
} from '../store/slices/walletSlice';

const Web3Context = createContext(null);

export const Web3Provider = ({ children }) => {
  const dispatch = useDispatch();
  const { account, isConnected } = useSelector((state) => state.wallet);
  const web3Ref = useRef(null);

  const handleAccountsChanged = useCallback(async (accounts) => {
    if (accounts.length === 0) {
      // MetaMask is locked or the user has disconnected all accounts
      dispatch(disconnectWallet());
    } else if (accounts[0] !== account) {
      // Account changed
      if (!web3Ref.current) {
        web3Ref.current = new Web3(window.ethereum);
      }
      const balanceWei = await web3Ref.current.eth.getBalance(accounts[0]);
      const balanceEth = web3Ref.current.utils.fromWei(balanceWei, 'ether');
      
      dispatch(connectWalletSuccess({
        account: accounts[0],
        networkId: await web3Ref.current.eth.net.getId(),
      }));
      dispatch(updateBalance(balanceEth));
    }
  }, [account, dispatch]);

  const handleChainChanged = useCallback((chainId) => {
    // Reload the page when the chain changes
    window.location.reload();
  }, []);

  const connectWallet = useCallback(async () => {
    dispatch(connectWalletStart());
    
    try {
      if (!window.ethereum) {
        throw new Error('Please install MetaMask or another Web3 wallet');
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      web3Ref.current = new Web3(window.ethereum);
      const networkId = await web3Ref.current.eth.net.getId();
      
      // Get the balance
      const balanceWei = await web3Ref.current.eth.getBalance(accounts[0]);
      const balanceEth = web3Ref.current.utils.fromWei(balanceWei, 'ether');

      dispatch(
        connectWalletSuccess({
          account: accounts[0],
          networkId: networkId.toString(),
        })
      );
      dispatch(updateBalance(balanceEth));

      // Set up event listeners
      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);
      
      return web3Ref.current;
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      dispatch(connectWalletFailure(error.message));
      return null;
    }
  }, [dispatch, handleAccountsChanged, handleChainChanged]);

  const sendTransaction = useCallback(async (to, value, data = '') => {
    if (!isConnected || !account) {
      throw new Error('Wallet not connected');
    }

    try {
      if (!web3Ref.current) {
        web3Ref.current = new Web3(window.ethereum);
      }
      
      const valueInWei = web3Ref.current.utils.toWei(value, 'ether');
      
      const tx = {
        from: account,
        to,
        value: valueInWei,
        data,
      };

      // Estimate gas
      const gas = await web3Ref.current.eth.estimateGas(tx);
      tx.gas = gas;

      // Send transaction
      const receipt = await web3Ref.current.eth.sendTransaction(tx);
      
      // Update balance after successful transaction
      const balanceWei = await web3Ref.current.eth.getBalance(account);
      const balanceEth = web3Ref.current.utils.fromWei(balanceWei, 'ether');
      dispatch(updateBalance(balanceEth));
      
      return receipt;
    } catch (error) {
      console.error('Transaction failed:', error);
      throw error;
    }
  }, [account, dispatch, isConnected]);

  // Clean up event listeners on unmount
  useEffect(() => {
    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [handleAccountsChanged, handleChainChanged]);

  const disconnectWallet = useCallback(() => {
    if (window.ethereum) {
      try {
        // Remove specific listeners instead of all listeners
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      } catch (error) {
        console.warn('Error removing event listeners:', error);
      }
    }
    
    // Reset the Web3 instance
    web3Ref.current = null;
    
    // Dispatch the disconnect action
    dispatch(disconnectWallet());
  }, [dispatch, handleAccountsChanged, handleChainChanged]);

  return (
    <Web3Context.Provider
      value={{
        connectWallet,
        sendTransaction,
        disconnectWallet,
        isConnected,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};
