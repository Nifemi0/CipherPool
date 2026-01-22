# CipherPool - Privacy-First FHE Lottery (Non-Custodial)

CipherPool is a decentralized application on the Octra blockchain that utilizes Hyper-FHE to provide a completely private, wallet-to-wallet lottery experience.

## Project Structure
- `/contracts`: Rust smart contracts with FHE identity encryption and nullifier logic.
- `/backend`: Node.js monitoring layer for on-chain events and anonymized analytics.
- `/docs`: Architecture, Non-Custodial SDK guides, and FHE security specs.

## Key Features
- **Wallet-Only Deposits**: Fully non-custodial; funds move directly from your wallet to the encrypted pool.
- **Encrypted Identity**: All participant addresses are stored as FHE-encrypted identifiers (Ciphers).
- **On-Chain Settlement**: Winner selection and payouts happen entirely within the Octra FHE environment.
- **Double-Entry Prevention**: Uses encrypted nullifiers to ensure 1 entry per wallet without deanonymization.

## Getting Started

### Local Setup (Windows)
```powershell
./scripts/setup.ps1
```

### Docker Simulation
Start a local Octra testnet simulator and the orchestrator API:
```bash
docker-compose up
```

## CI/CD Workflow
This project uses **GitHub Actions** for automated testing and deployment:
- **Linting & Testing**: Every PR triggers a full suite of Vitest (backend) and Cargo (contracts) tests.
- **WASM Compilation**: Contracts are compiled to WASM in the CI environment to ensure compatibility with the Octra runtime.
- **Automated Deployment**: Successful merges to `main` trigger an automated deployment to the Octra Testnet.

## Deployment Checklist
1. [ ] Generate FHE Keypair for Pool Payouts.
2. [ ] Validate encrypted nullifier logic against the latest Octra simulator.
3. [ ] Register the pool orchestrator as a trusted relayer on-chain.

---
Created by Antigravity for CipherPool.
