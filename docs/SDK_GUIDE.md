# CipherPool SDK Documentation (Non-Custodial)

The CipherPool SDK enables seamless, privacy-first interaction with Octra's FHE lottery pools directly from user wallets.

## Installation
```bash
npm install @cipherpool/sdk
```

## Usage

### 1. Connect Wallet
CipherPool is fully non-custodial. Use the Octra wallet provider to initialize.
```javascript
import { OctraWallet } from '@cipherpool/sdk';

const wallet = await OctraWallet.connect();
const userAddress = await wallet.getAddress();
```

### 2. Making an Encrypted Deposit
To join a pool, you must encrypt your wallet identity and generate a nullifier locally to prevent tracking.
```javascript
const poolId = 1;

// 1. Encrypt your address for the Octra network
const encryptedAddr = await wallet.encrypt(userAddress);

// 2. Generate a unique nullifier for this pool (FHE-specific)
// This prevents double deposits without revealing your address
const encryptedNullifier = await wallet.generateNullifier(poolId);

const tx = await client.deposit(poolId, encryptedAddr, encryptedNullifier);
console.log('Private Entry Confirmed:', tx.hash);
```

### 3. On-Chain Payout
Winners receive funds directly to their wallets. The identity of the winner is never publicly announced; instead, users check their wallet balances or the `PoolResolved` event.
```javascript
client.on('PoolResolved', (poolId) => {
    console.log(`Pool ${poolId} has been resolved. Check your wallet for winnings!`);
});
```

## Security Best Practices
- **Local Nullifiers**: Nullifiers must be derived from a high-entropy secret stored only in the user's wallet.
- **Circuit Integrity**: Always verify that the FHE circuits being used for settlement are audited and hosted on-chain.
