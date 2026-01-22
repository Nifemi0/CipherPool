const http = require('http');

const PORT = 3001;

// State management
let pools = [
    {
        id: 1,
        title: "Daily Flash Pool",
        description: "Quick round, results every 24 hours.",
        totalParticipants: 452,
        poolSize: 452,
        timeLeft: 3600 * 4, // 4 hours in seconds
        status: 'active',
        entryFee: 1
    },
    {
        id: 2,
        title: "Weekly Mega Circuit",
        description: "The biggest pool of the week. Full FHE isolation.",
        totalParticipants: 1540,
        poolSize: 1540,
        timeLeft: 86400 * 2,
        status: 'active',
        entryFee: 1
    },
    {
        id: 3,
        title: "The Cipher Jackpot",
        description: "Special monthly event. Zero metadata leakage.",
        totalParticipants: 120,
        poolSize: 120,
        timeLeft: "Upcoming",
        status: 'upcoming',
        entryFee: 1
    }
];

// Orchestration Loop (Every 1 second for demo smoothness)
setInterval(() => {
    pools = pools.map(pool => {
        if (pool.status === 'active' && typeof pool.timeLeft === 'number') {
            const newTime = pool.timeLeft - 1;
            if (newTime <= 0) {
                console.log(`Pool ${pool.id} closing. Selecting winner via FHE...`);
                return { ...pool, timeLeft: 0, status: 'closed' };
            }
            return { ...pool, timeLeft: newTime };
        }
        return pool;
    });

    // Automatically revive closed Daily pools for demo
    const daily = pools.find(p => p.id === 1);
    if (daily && daily.status === 'closed') {
        console.log("Resetting Daily Flash Pool...");
        daily.status = 'active';
        daily.timeLeft = 3600 * 4; // Reset to 4 hours
        daily.totalParticipants = 0;
        daily.poolSize = 0;
    }
}, 1000);

const server = http.createServer((req, res) => {
    // CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.url === '/api/stats' && req.method === 'GET') {
        const stats = {
            totalLiquidity: pools.reduce((acc, p) => acc + p.poolSize, 0),
            activeCircuits: pools.filter(p => p.status === 'active').length,
            verifiedIdentities: 3110 + pools.reduce((acc, p) => acc + p.totalParticipants, 0),
            fheCalculations: "82M+"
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
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const { poolId } = JSON.parse(body);
                const pool = pools.find(p => p.id === poolId);

                if (pool && pool.status === 'active') {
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
                res.writeHead(400);
                res.end(JSON.stringify({ error: 'Bad Request' }));
            }
        });
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not Found' }));
    }
});

server.listen(PORT, () => {
    console.log(`CipherPool Smart Orchestrator running on port ${PORT}`);
});
