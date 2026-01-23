const http = require('http');
const { ethers } = require('ethers');
const fs = require('fs');

const PORT = 3001;
const RPC_URL = process.env.RPC_URL || "http://localhost:8545"; // Default to local node
const PRIVATE_KEY = process.env.RELAYER_KEY; // Must be set in production
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x0000000000000000000000000000000000000000";

const ABI = JSON.parse(fs.readFileSync('./cipher_pool_abi.json', 'utf8'));

// Initialize Provider
console.log(`[INIT] Connecting to Blockchain at ${RPC_URL}...`);
const provider = new ethers.JsonRpcProvider(RPC_URL);

// Relayer Wallet (Only needed if writing transactions)
let relayer = null;
if (PRIVATE_KEY) {
    relayer = new ethers.Wallet(PRIVATE_KEY, provider);
    console.log(`[INIT] Relayer Wallet Active: ${relayer.address}`);
} else {
    console.warn("[INIT] No RELAYER_KEY found. Orchestrator is in READ-ONLY mode.");
}

// Contract Instances
const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
const contractWithSigner = relayer ? contract.connect(relayer) : null;

// State Cache (Refreshed from Chain)
let pools = [];
let stats = {
    totalLiquidity: 0,
    activeCircuits: 0,
    verifiedIdentities: 0,
    fheCalculations: "0"
};

// --- CHAIN SYNC LOGIC ---

async function syncState() {
    try {
        // Fetch global pool count
        // Note: In a real app, optimize this with Multicall or a subgraph
        const poolCount = await contract.get_pool_count();
        const count = Number(poolCount);

        let fetchedPools = [];
        let totalLiq = 0;
        let totalIdentities = 0;

        for (let i = 1; i <= count; i++) {
            const p = await contract.get_pool(i);

            // Format Data
            const poolData = {
                id: Number(p.id),
                creator: p.creator,
                // Simple assumption: 1 Block = 1 Second for testnet, or fetch block timestamp
                timeLeft: Number(p.end_block) - (await provider.getBlockNumber()),
                maxParticipants: Number(p.max_participants),
                totalParticipants: Number(p.total_participants),
                poolSize: Number(p.pool_balance),
                status: p.is_closed ? 'closed' : 'active',
                title: `Pool #${p.id}`, // Would fetch metadata from IPFS in prod
                description: `Max ${p.max_participants} Participants`,
                entryFee: Number(p.entry_fee)
            };

            fetchedPools.push(poolData);
            totalLiq += poolData.poolSize;
            totalIdentities += poolData.totalParticipants;
        }

        pools = fetchedPools;

        stats = {
            totalLiquidity: totalLiq,
            activeCircuits: pools.filter(p => p.status === 'active').length,
            verifiedIdentities: totalIdentities,
            fheCalculations: `${totalIdentities * 120} Ops` // Estimation based on circuit usage
        };

        console.log(`[SYNC] Synced ${pools.length} pools from chain.`);

    } catch (e) {
        console.error(`[SYNC ERROR] Failed to sync with chain (Is it running?):`, e.message);
    }
}

// Polling Loop (Every 10s)
setInterval(syncState, 10000);

// --- ORCHESTRATION LOGIC (RELAYER) ---

async function checkAndResolve() {
    if (!relayer) return;

    pools.forEach(async (pool) => {
        if (pool.status === 'active') {
            const isExpired = pool.timeLeft <= 0;
            const isFull = pool.totalParticipants >= pool.maxParticipants;

            if (isExpired || isFull) {
                console.log(`[RELAYER] Triggering Resolution for Pool ${pool.id}...`);
                try {
                    const tx = await contractWithSigner.resolve_pool(pool.id);
                    console.log(`[RELAYER] Resolution TX Sent: ${tx.hash}`);
                    await tx.wait();
                    console.log(`[RELAYER] Pool ${pool.id} Resolved Successfully.`);
                    syncState(); // Force update
                } catch (e) {
                    console.error(`[RELAYER] Failed to resolve pool ${pool.id}:`, e.message);
                }
            }
        }
    });
}

setInterval(checkAndResolve, 15000);

// --- API SERVER ---

const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

    if (req.url === '/api/stats' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(stats));
    }
    else if (req.url === '/api/pools' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(pools));
    }
    // Note: /participate endpoint removed. Client MUST submit transactions directly to chain.
    else {
        res.writeHead(404); res.end(JSON.stringify({ error: 'Not Found' }));
    }
});

server.listen(PORT, () => {
    console.log(`CipherPool Relayer Node running on port ${PORT}`);
    // Initial sync
    syncState();
});
