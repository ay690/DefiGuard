
---

# Web3 Wallet Integration Setup

## Core Packages Used

This project leverages several essential packages for Web3 integration and state management:

* **@web3-react** → Handles Web3 wallet connections
* **@web3-react/injected-connector** → Specifically for MetaMask/injected wallets
* **@reduxjs/toolkit** → Simplifies Redux state management
* **react-redux** → Provides React bindings for Redux
* **ethers** → Enables Ethereum blockchain interactions

---

## Main Components

### 1. Web3Context (Context API)

* Manages Web3 connection state
* Handles wallet connection and disconnection
* Provides the Web3 instance to components

### 2. Redux Store

* Acts as the central state manager
* Includes a `walletSlice` to handle wallet-related state:

  * Account address
  * Balance
  * Network
  * Transaction status

### 3. ConnectWalletButton

* A UI component for connecting/disconnecting a wallet
* Uses `Web3Context` for handling connection logic

### 4. Wallet Page

* Displays wallet information such as account address and balance
* Handles transaction-related interactions

---

## Data Flow

1. User clicks **Connect Wallet**
2. `Web3Context` manages the connection process
3. On success, the Redux store is updated with wallet data
4. The **Wallet Page** reads data from Redux and displays account details

---

## Key Features

* Persistent wallet connection
* Automatic state updates
* Error handling for transactions
* Network switching support

---

## Architecture Overview

This setup combines **Redux** for global state management with the **Context API** for Web3 connection handling. It ensures a clean separation of concerns between UI, state management, and Web3 logic — a widely adopted pattern for building decentralized applications (dApps).

---

