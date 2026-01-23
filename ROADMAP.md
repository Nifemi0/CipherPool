# CipherPool Roadmap

This document matches the current development state of **CipherPool (v1.0-alpha)** and outlines the path to Mainnet.

## 🏆 Current Status: Service-Ready Architecture
**Phase 1 (Prototype & Architecture)** is **COMPLETE**.  
The system has graduated from a standalone simulation to a fully integrated **Web3 dApp architecture** that speaks directly to blockchain nodes.

### ✅ What We Have Built

#### 1. Smart Contracts (The 'Brain')
*   **Privacy Engine**: Implemented `CipherPool` contract in Rust.
*   **Encrypted Logic**: 
    *   **Nullifiers**: Prevents double-deposits using fully homomorphic encryption checks (`FheBool`).
    *   **Winner Selection**: Implemented logic for selecting a winner from encrypted participants without decrypting the list.
*   **Traffic Control**: Added `max_participants` capacity checks to auto-trigger pool closure.

#### 2. Backend (The 'Orchestrator')
*   **From Sim to Real**: Replaced the mock loop with a real **Indexer/Relayer**.
*   **Chain Sync**: The backend now connects to an RPC node, fetches real contract state, and serves it to the frontend.
*   **Automation**: Automatically monitors pools 24/7 and sends transactions to satisfy pool closure conditions (Time or Capacity).

#### 3. Frontend (The 'Interface')
*   **Mature Design**: "Cyber-Noir" aesthetic, professional typography, no emojis.
*   **Web3 Integration**: 
    *   `WalletContext`: Manages injected wallet connections (Ready for Window.ethereum).
    *   `OctraSDK`: Transitioned from mock data to real `ethers.js` calls. Writes go directly to the chain; reads come from our indexer.
*   **Monitoring**: Added a live "Encrypted Activity Feed" to visualize protocol health.

---

## 🚧 What Remains (The Path to Production)

### Phase 2: Infrastructure & Genesis (Immediate Next Steps)
Now that the code is "Real", it needs a "Real Environment" to live in.

*   [ ] **Deploy Contracts**: Compile and deploy the Rust contracts to the **Octra Testnet**.
*   [ ] **Infrastucture Config**:
    *   Set up a permanent RPC endpoint.
    *   Fund a "Relayer Wallet" for the backend to pay for automation gas.
*   [ ] **Client-Side Encryption (WASM)**:
    *   Currently, `OctraSDK.encryptAddress` sends hex placeholders.
    *   **Task**: Integrate the actual `tfhe.wasm` library so the browser generates valid FHE ciphertexts before sending the transaction.

### Phase 3: Security & Optimization
*   [ ] **Access Control**: Add `Ownable` or `RoleBased` permissions to the contract to pause the protocol in emergencies.
*   [ ] **Gas Optimization**: The Indexer currently polls every 10s. Optimize this using Event Listeners (WebSockets) to reduce RPC costs.
*   [ ] **Audit**: Verify the FHE logic (Nullifiers/Shuffle) guarantees mathematical privacy.

### Phase 4: Mainnet Launch
*   [ ] **Multi-Asset Support**: Allow pools with entry fees in USDC/ETH (via bridge), not just native OCTRA.
*   [ ] ** Governance**: Decentralize the Relayer network so no single entity controls the automation.

---

## 🛠 Tech Stack Summary
*   **Contracts**: Rust (Octra FHE SDK)
*   **Frontend**: React, TypeScript, Tailwind CSS, Ethers.js, Lucide
*   **Backend**: Node.js, Ethers.js (Indexer)
*   **Deployment**: Docker (Backend), Vite (Frontend)
