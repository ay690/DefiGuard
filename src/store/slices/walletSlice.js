import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  account: null,
  balance: '0',
  networkId: null,
  isConnected: false,
  transactions: [],
  error: null,
  isLoading: false,
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    connectWalletStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    connectWalletSuccess: (state, action) => {
      const { account, networkId } = action.payload;
      state.account = account;
      state.networkId = networkId;
      state.isConnected = true;
      state.isLoading = false;
    },
    connectWalletFailure: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    updateBalance: (state, action) => {
      state.balance = action.payload;
    },
    addTransaction: (state, action) => {
      state.transactions.unshift(action.payload);
    },
    disconnectWallet: (state) => {
      return { ...initialState };
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
  },
});

export const {
  connectWalletStart,
  connectWalletSuccess,
  connectWalletFailure,
  updateBalance,
  addTransaction,
  disconnectWallet,
  setError,
} = walletSlice.actions;

export default walletSlice.reducer;
