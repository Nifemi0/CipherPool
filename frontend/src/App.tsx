import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Shield,
    Wallet,
    Zap,
    BarChart3,
    Clock,
    CheckCircle2,
    AlertCircle,
    Lock,
    ArrowRight,
    Loader2
} from 'lucide-react';
import { OctraSDK, Pool, Stats } from './lib/octra';
import Docs from './Docs';
import { WalletProvider, useWallet } from './context/WalletContext';
import ActivityFeed from './components/ActivityFeed';

const Dashboard: React.FC = () => {
    // Use the robust WalletContext hook
    const { address, connect, isConnecting, disconnect } = useWallet();

    // Local state for app-specific interactions
    const [isParticipating, setIsParticipating] = useState<number | null>(null);
    const [txHash, setTxHash] = useState<string | null>(null);
    const [pools, setPools] = useState<Pool[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [p, s] = await Promise.all([
                    OctraSDK.getPools(),
                    OctraSDK.getStats()
                ]);
                setPools(p);
                setStats(s);
            } catch (e) {
                console.error("Sync error:", e);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleParticipate = async (poolId: number) => {
        if (!address) return;
        setIsParticipating(poolId);

        try {
            const encryptedAddr = await OctraSDK.encryptAddress(address);
            const nullifier = await OctraSDK.generateNullifier(poolId);
            const res = await OctraSDK.deposit(poolId, encryptedAddr, nullifier);
            setTxHash(res.hash);

            setTimeout(() => {
                setIsParticipating(null);
                setTxHash(null);
            }, 5000);
        } catch (e) {
            console.error(e);
            setIsParticipating(null);
        }
    };

    return (
        <div className="min-h-screen pb-20 px-4 md:px-8">
            <nav className="flex items-center justify-between py-10 max-w-7xl mx-auto border-b border-white/5 mb-16">
                <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center">
                        <Shield className="text-white w-5 h-5" />
                    </div>
                    <h1 className="text-xl font-bold tracking-tighter uppercase whitespace-nowrap">
                        Cipher<span className="text-secondary opacity-80">Pool</span>
                    </h1>
                </div>

                <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-4 text-xs font-medium text-muted uppercase tracking-widest">
                        <span onClick={() => navigate('/docs')} className="hover:text-primary cursor-pointer transition-colors">Documentation</span>
                    </div>
                    <button
                        onClick={address ? disconnect : connect}
                        disabled={isConnecting}
                        className={address ? "btn-ghost flex items-center gap-3 text-emerald-400 border-emerald-400/20" : "btn-primary flex items-center gap-3"}
                    >
                        {isConnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                        {address ? (
                            <span className="flex items-center gap-3">
                                {address.substring(0, 6)}...{address.substring(address.length - 4)}
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                            </span>
                        ) : "Connect Terminal"}
                    </button>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto">
                <header className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-16">
                    <StatCard label="Total Liquidity" value={`${stats?.totalLiquidity || 0}`} unit="OCTRA" badge="Validated" icon={<Lock className="text-muted/40 w-3 h-3" />} />
                    <StatCard label="Active Circuits" value={`${stats?.activeCircuits || 0}`} badge="Encrypted" icon={<Zap className="text-muted/40 w-3 h-3" />} />
                    <StatCard label="Verified Identities" value={`${stats?.verifiedIdentities || 0}`} badge="ZK-Compliant" icon={<Shield className="text-muted/40 w-3 h-3" />} />
                    <StatCard label="FHE Calculations" value={`${stats?.fheCalculations || '0'}`} badge="HFHE Logic" icon={<BarChart3 className="text-muted/40 w-3 h-3" />} />
                </header>

                <section>
                    <div className="flex items-center justify-between mb-10 pb-6 border-b border-white/5">
                        <h2 className="text-2xl font-bold mb-1 tracking-tight">Available Liquidity Pools</h2>
                        <div className="hidden sm:flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-muted border border-white/10 px-5 py-2.5 rounded-md">
                            <Shield className="w-3.5 h-3.5 text-secondary" />
                            Protocol Isolated
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                        {pools.map((pool) => (
                            <PoolCard
                                key={pool.id}
                                pool={pool}
                                onParticipate={() => handleParticipate(pool.id)}
                                isConnected={!!address}
                                isLoading={isParticipating === pool.id}
                                isSuccess={isParticipating === pool.id && !!txHash}
                                txHash={txHash}
                            />
                        ))}
                    </div>

                    {/* New Activity Feed Section */}
                    <ActivityFeed />
                </section>
            </main>

            <footer className="max-w-7xl mx-auto mt-40 text-muted border-t border-white/5 pt-12 flex flex-col items-center">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-6">CipherPool Protocol Layer</p>
                <div className="flex justify-center gap-8 text-[11px] font-medium opacity-60">
                    <span onClick={() => navigate('/docs')} className="hover:text-white cursor-pointer transition-all uppercase tracking-widest">Documentation</span>
                </div>
            </footer>
        </div>
    );
};

// Reusable Stat Card
const StatCard = ({ label, value, unit, badge, icon }: any) => (
    <div className="glass-card p-8 flex flex-col gap-4">
        <div className="flex items-center justify-between">
            <span className="text-muted text-[10px] uppercase tracking-widest font-bold">{label}</span>
            {icon}
        </div>
        <h2 className="text-2xl font-bold cipher-text">{value} {unit && <span className="text-xs font-normal text-muted">{unit}</span>}</h2>
        <div className="badge-privacy w-fit">{badge}</div>
    </div>
);

interface PoolCardProps {
    pool: Pool;
    onParticipate: () => void;
    isConnected: boolean;
    isLoading: boolean;
    isSuccess: boolean;
    txHash: string | null;
}

const PoolCard: React.FC<PoolCardProps> = ({ pool, onParticipate, isConnected, isLoading, isSuccess, txHash }) => {
    return (
        <motion.div
            whileHover={{ y: -4 }}
            className={`glass-card p-8 flex flex-col h-full relative overflow-hidden transition-all duration-300 ${isLoading ? 'border-primary/40' : ''}`}
        >
            <div className="flex items-start justify-between mb-8">
                <div className={`w-10 h-10 rounded-md flex items-center justify-center border ${pool.status === 'active' ? 'bg-white/5 border-white/10 text-white' : 'bg-transparent border-white/5 text-muted'
                    }`}>
                    {pool.status === 'active' ? <Zap className="w-5 h-5" /> : <Clock className="w-4 h-4" />}
                </div>
                {pool.status === 'active' && (
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-emerald-400">Live</span>
                    </div>
                )}
            </div>

            <h3 className="text-lg font-bold mb-1 tracking-tight">{pool.title}</h3>
            <p className="text-muted text-xs mb-10 leading-relaxed opacity-70">{pool.description}</p>

            <div className="space-y-4 mb-10 text-[11px] uppercase tracking-wider font-bold">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-muted/60">Target Pool</span>
                    <span className="cipher-text text-white">{pool.poolSize} OCTRA</span>
                </div>
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="text-muted/60">Participants</span>
                    <span className="cipher-text text-white">{pool.totalParticipants}</span>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-muted/60">Execution in</span>
                    <span className="cipher-text text-secondary">{typeof pool.timeLeft === 'number' ? OctraSDK.formatTime(pool.timeLeft) : pool.timeLeft}</span>
                </div>
            </div>

            <div className="mt-auto">
                <AnimatePresence mode="wait">
                    {isSuccess ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-4 flex flex-col gap-2"
                        >
                            <div className="flex items-center gap-2 text-emerald-400 font-bold text-[10px] uppercase tracking-widest">
                                <CheckCircle2 className="w-3 h-3" />
                                Validated
                            </div>
                            <p className="text-[9px] text-muted font-mono truncate tracking-tight">{txHash}</p>
                        </motion.div>
                    ) : (
                        <button
                            onClick={onParticipate}
                            disabled={!isConnected || pool.status !== 'active' || isLoading}
                            className={`w-full py-3.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all 
                                ${!isConnected ? 'bg-white/[0.02] text-muted/30 cursor-not-allowed border border-white/5' :
                                    isLoading ? 'bg-white/10 text-white' :
                                        pool.status !== 'active' ? 'bg-transparent text-muted/40 border border-white/5' :
                                            'btn-primary'}`}
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-3 animate-pulse">
                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    Synchronizing
                                </span>
                            ) : pool.status !== 'active' ? pool.status.toUpperCase() : (
                                <span className="flex items-center justify-center gap-2">
                                    Participate
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </span>
                            )}
                        </button>
                    )}
                </AnimatePresence>
            </div>

            {!isConnected && pool.status === 'active' && (
                <div className="absolute top-0 left-0 w-full h-full bg-black/60 backdrop-blur-[2px] z-10 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity duration-500">
                    <div className="bg-surface border border-white/10 px-4 py-2 rounded text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                        <AlertCircle className="w-3 h-3" />
                        Auth Required
                    </div>
                </div>
            )}
        </motion.div>
    );
}

const App: React.FC = () => {
    return (
        <WalletProvider>
            <Router>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/docs" element={<Docs />} />
                </Routes>
            </Router>
        </WalletProvider>
    );
};

export default App;
