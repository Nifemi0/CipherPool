const http = require('http');

const PORT = 3001;

// --- Advanced Orchestrator State ---
let globalStats = {
    processedHashes: 12543, // Simulated historical data
    startTime: Date.now()
};

let pools = [
    {
        id: 1,
        title: "Daily Flash Pool",
        description: "Quick round. 24h Timer. Max 500.",
        totalParticipants: 452,
        maxParticipants: 500,
        poolSize: 452,
        timeLeft: 120, // 2 minutes for demo closing
        status: 'active',
        entryFee: 1
    },
    {
        id: 2,
        title: "Weekly Mega Circuit",
        description: "High capacity. 7 Day Timer. Max 5000.",
        totalParticipants: 1540,
        maxParticipants: 5000,
        poolSize: 1540,
        timeLeft: 86400 * 2,
        status: 'active',
        entryFee: 1
    },
    {
        id: 3,
        title: "The Cipher Jackpot",
        description: "Whale pool. No Cap. Monthly.",
        totalParticipants: 120,
        maxParticipants: 999999,
        poolSize: 120,
        timeLeft: "Upcoming",
        status: 'upcoming',
        entryFee: 1
    }
];

// --- FHE Operator Simulation Loop ---
// Runs every 1 second to manage pool lifecycle
setInterval(() => {
    pools = pools.map(pool => {
        if (pool.status === 'active' && typeof pool.timeLeft === 'number') {
            const newTime = pool.timeLeft - 1;

            // CHECK 1: Time-based Closure
            if (newTime <= 0) {
                console.log(`[ORCHESTRATOR] Pool ${pool.id} TIME EXPIRED. Triggering FHE Shuffle...`);
                return { ...pool, timeLeft: 0, status: 'calculating' }; // New intermediate state
            }

            // CHECK 2: Size-based Closure (Simulated)
            if (pool.totalParticipants >= pool.maxParticipants) {
                console.log(`[ORCHESTRATOR] Pool ${pool.id} CAP REACHED. Triggering FHE Shuffle...`);
                return { ...pool, status: 'calculating' };
            }

            return { ...pool, timeLeft: newTime };
        }

        // CHECK 3: Resolve 'Calculating' pools (Simulate FHE Computation Delay)
        if (pool.status === 'calculating') {
            // In a real node, this takes time. We simulate 5 ticks.
            if (!pool.fheTicks) pool.fheTicks = 0;
            pool.fheTicks++;

            if (pool.fheTicks > 5) {
                console.log(`[ORCHESTRATOR] Pool ${pool.id} RESOLVED. Winner Selected.`);
                return { ...pool, status: 'closed', fheTicks: 0 };
            }
        }

        return pool;
    });

    // CHECK 4: Revive / Recycle Logic (The "Operator Bot")
    const daily = pools.find(p => p.id === 1);
    if (daily && daily.status === 'closed') {
        // Wait a bit before reopening to let users see "Closed" state
        if (!daily.regenTicks) daily.regenTicks = 0;
        daily.regenTicks++;

        if (daily.regenTicks > 10) {
            console.log("[ORCHESTRATOR] Regenerating Daily Flash Pool...");
            daily.status = 'active';
            daily.timeLeft = 3600 * 24;
            daily.totalParticipants = 0;
            daily.poolSize = 0;
            daily.regenTicks = 0;
            globalStats.processedHashes++;
        }
    }
}, 1000);

// --- Server boilerplate ---
const server = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

    if (req.url === '/api/stats' && req.method === 'GET') {
        const stats = {
            totalLiquidity: pools.reduce((acc, p) => acc + p.poolSize, 0),
            activeCircuits: pools.filter(p => p.status === 'active').length,
            verifiedIdentities: 3110 + pools.reduce((acc, p) => acc + p.totalParticipants, 0),
            fheCalculations: `${82 + globalStats.processedHashes}M+` // Dynamic stat
        };
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(stats));
    }
    else if (req.url === '/api/pools' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(pools));
    }
    else if (req.url === '/api/participate' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try {
                const { poolId } = JSON.parse(body);
                const pool = pools.find(p => p.id === poolId);

                if (pool && pool.status === 'active') {
                    if (pool.totalParticipants >= pool.maxParticipants) {
                        res.writeHead(400);
                        res.end(JSON.stringify({ error: 'Pool is full' }));
                        return;
                    }

                    pool.totalParticipants += 1;
                    pool.poolSize += pool.entryFee;
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({
                        success: true,
                        txHash: '0x' + Math.random().toString(16).substring(2, 66)
                    }));
                } else {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid pool' }));
                }
            } catch (e) {
                res.writeHead(400); res.end(JSON.stringify({ error: 'Bad Request' }));
            }
        });
    } else {
        res.writeHead(404); res.end(JSON.stringify({ error: 'Not Found' }));
    }
});

server.listen(PORT, () => {
    console.log(`CipherPool Operator Node running on port ${PORT}`);
});
