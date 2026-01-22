import axios from 'axios';

// Use environment variable for production, fallback to local for dev
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export interface Pool {
    id: number;
    title: string;
    description: string;
    totalParticipants: number;
    poolSize: number;
    timeLeft: number | string; // backend sends seconds, frontend might format
    status: 'active' | 'closed' | 'upcoming';
    entryFee: number;
}

export interface Stats {
    totalLiquidity: number;
    activeCircuits: number;
    verifiedIdentities: number;
    fheCalculations: string;
}

export class OctraSDK {
    static async getStats(): Promise<Stats> {
        const res = await axios.get(`${API_BASE}/stats`);
        return res.data;
    }

    static async getPools(): Promise<Pool[]> {
        const res = await axios.get(`${API_BASE}/pools`);
        return res.data;
    }

    static async encryptAddress(address: string): Promise<string> {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(`Cipher(0x${Array.from(address).map(c => c.charCodeAt(0).toString(16)).join('').slice(0, 32)}...)`);
            }, 800);
        });
    }

    static async generateNullifier(poolId: number): Promise<string> {
        return `Nullifier-${poolId}-${Math.random().toString(36).substring(7)}`;
    }

    static async deposit(poolId: number, _encryptedAddr: string, _nullifier: string): Promise<{ hash: string }> {
        const res = await axios.post(`${API_BASE}/participate`, { poolId });
        return { hash: res.data.txHash };
    }

    static formatTime(seconds: number): string {
        if (typeof seconds !== 'number') return seconds;
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
}
