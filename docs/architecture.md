# CipherPool Backend Architecture (Wallet-Only / On-Chain Focus)

## Overview
CipherPool is a fully non-custodial, privacy-preserving lottery built on Octra. It utilizes Hyper-FHE to ensure that participants' identities (wallet addresses) and deposit amounts are never exposed in plaintext, even to the contract creator.

## Components

### 1. Smart Contracts (Octra / Rust)
The entire lottery lifecycle resides on-chain.
- **Encrypted Identity**: Wallet addresses are stored as encrypted identifiers (Ciphers) to prevent tracking.
- **Double-Deposit Prevention**: Uses FHE-based nullifiers or encrypted maps to ensure one entry per wallet per pool without revealing the wallet address.
- **On-Chain Payouts**: The payout logic is executed via an FHE circuit that triggers a transfer to the winner's wallet address (only revealed to the network's settlement layer at the moment of payout, or handled via encrypted balance updates).

### 2. Node.js Layer (Monitor & Relayer)
In this revised model, the Node.js backend acts purely as a **Relayer** and **Real-time Monitor**.
- **Aggregated Stats**: Fetches anonymized on-chain data to provide a dashboard.
- **Event Forwarding**: Notifies the UI when pools close or payouts are processed.

### 3. Data Flow
1. **Wallet Connection**: User connects via Octra-compatible wallet.
2. **Encrypted Submission**: The wallet encrypts the `(Address, 1 OCTRA)` tuple locally.
3. **On-Chain Entry**: The contract validates the encrypted 1 OCTRA fee and checks for a unique encrypted nullifier to prevent double-entry.
4. **FHE Winner Selection**: On pool expiry, the contract uses VRF to shift the participant array and identifies the winner index—all within the FHE environment.
5. **Direct Payout**: The winning wallet receives the total pool balance.

## Security Considerations
- **Non-Custodial**: Users retain control of their keys; the contract only manages the logic of the pool.
- **Privacy Settlement**: Payouts are designed to happen such that observers cannot link the winner back to their initial deposit transaction.
