# Wallet Integration Guide

## Overview
This app now includes complete MetaMask wallet integration for creating accounts, connecting wallets, and creating vaults on the blockchain.

## Features Implemented

### 1. Account Registration Flow
- User fills out registration form with username, email, phone, and password
- After successful validation, MetaMask popup appears to connect wallet
- Wallet connection is required to complete account creation

### 2. Wallet Connection
- MetaMask popup when "Connect Wallet" is clicked
- Displays connected wallet address and ETH balance in navbar
- Dropdown menu shows full wallet address and disconnect option
- Automatic reconnection on page refresh if wallet was previously connected

### 3. Vault Creation with Smart Contract
- User must be connected to wallet to create vaults
- MetaMask popup for transaction signing when creating vault
- Real-time transaction status updates
- Integration with deployed smart contract at address: `0x2B4c34DA93Cf4f4CCf0EA1D92E1A6B1D33769930`

## How to Use

### Step 1: Register Account
1. Go to the "Register" tab
2. Fill out all required fields
3. Click "Create Account"
4. MetaMask will popup - approve the connection

### Step 2: Connect Wallet
1. If not already connected, click "Connect Wallet" in navbar
2. MetaMask will popup - approve the connection
3. Your wallet address and balance will be displayed

### Step 3: Create Vault
1. Go to "Create Vault" tab
2. Enter target amount in ETH
3. Select unlock date (must be at least 24 hours from now)
4. Click "Create Vault"
5. MetaMask will popup for transaction signing
6. Approve the transaction
7. Wait for confirmation

## Technical Details

### Smart Contract Functions Used
- `createVault(targetAmount, unlockDate, label)` - Creates new vault
- All amounts are converted from ETH to Wei for blockchain transactions
- Dates are converted to Unix timestamps

### Error Handling
- Insufficient funds detection
- User rejection handling
- Network error handling
- Transaction failure recovery

### State Management
- Wallet context manages connection state globally
- Automatic balance updates
- Account change detection
- Chain change detection

## Requirements
- MetaMask browser extension installed
- Ethereum network connection (testnet or mainnet)
- Sufficient ETH balance for gas fees and vault creation

## Security Features
- No private keys stored in the app
- All transactions require user approval in MetaMask
- Secure contract interaction through ethers.js
- Input validation and sanitization
