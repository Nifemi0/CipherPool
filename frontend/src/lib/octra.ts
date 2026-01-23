import axios from 'axios';
import { ethers } from 'ethers';
import ABI from './cipher_pool_abi.json';

// Env variables
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";

export interface Pool {
    id: number;
    title: string;
    description: string;
    totalParticipants: number;
    poolSize: number;
    timeLeft: number | string;
    status: 'active' | 'closed' | 'upcoming';
    entryFee: number;
    maxParticipants: number;
}

export interface Stats {
    totalLiquidity: number;
    activeCircuits: number;
    verifiedIdentities: number;
    fheCalculations: string;
}

export class OctraSDK {
    // Read operations go to the Indexer (Backend) for speed/aggregation
    static async getStats(): Promise<Stats> {
        const res = await axios.get(`${API_BASE}/stats`);
        return res.data;
    }

    static async getPools(): Promise<Pool[]> {
        const res = await axios.get(`${API_BASE}/pools`);
        return res.data;
    }

    // Write operations go DIRECTLY to the Blockchain
    static async deposit(poolId: number, encryptedAddr: string, nullifier: string): Promise<{ hash: string }> {
        if (!window.ethereum) throw new Error("No wallet found");

        const provider = new ethers.BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

        console.log(`[SDK] Submitting Deposit TX for Pool ${poolId}...`);

        // Note: encryptedAddr and nullifier should be hex strings
        const tx = await contract.deposit(
            poolId,
            encryptedAddr,
            BigInt(nullifier) // Assuming nullifier is compatible uint64
        );

        console.log(`[SDK] TX Sent: ${tx.hash}`);
        await tx.wait();

        return { hash: tx.hash };
    }

    // Client-side FHE Encryption (Stub for WebAudio/WASM lib)
    static async encryptAddress(address: string): Promise<string> {
        // In real Octra logic, this uses the TFHE WASM library
        // For now, we return a hex placeholder as the contract expects bytes
        return ethers.hexlify(ethers.toUtf8Bytes(`Encrypted(${address})`));
    }

    static async generateNullifier(poolId: number): Promise<string> {
        // Deterministic hash of (UserSecret + PoolID)
        // Stub:
        return "123456789"; // Dummy uint64
    }

    static formatTime(seconds: number): string {
        if (typeof seconds !== 'number') return seconds;
        if (seconds <= 0) return "Processing...";
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
}
