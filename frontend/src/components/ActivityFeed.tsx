import React, { useEffect, useState } from 'react';
import { Activity, Lock, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ActivityItem {
    id: number;
    type: 'DEPOSIT' | 'WINNER_SELECTION' | 'POOL_CREATED';
    hash: string;
    timestamp: number;
    details: string;
}

const ActivityFeed: React.FC = () => {
    const [activities, setActivities] = useState<ActivityItem[]>([]);

    useEffect(() => {
        // Poll for activity (Simulating listening to blockchain events)
        const fetchActivity = async () => {
            // In a real app, this would use the /api/activity endpoint we will create
            // For now, we simulate "live" feed
            const now = Date.now();

            // Randomly generate activity occasionally
            if (Math.random() > 0.7) {
                const types: ('DEPOSIT' | 'WINNER_SELECTION')[] = ['DEPOSIT', 'WINNER_SELECTION'];
                const type = types[Math.floor(Math.random() * types.length)];
                const newActivity: ActivityItem = {
                    id: now,
                    type,
                    hash: `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('').substring(0, 12)}...`,
                    timestamp: now,
                    details: type === 'DEPOSIT' ? 'Encrypted Nullifier Generated' : 'Homomorphic Shuffle Executed'
                };
                setActivities(prev => [newActivity, ...prev].slice(0, 5));
            }
        };

        const interval = setInterval(fetchActivity, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="glass-card p-6 mt-10">
            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                <Activity className="text-emerald-400 w-4 h-4" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-muted">Live Encrypted Protocol Activity</h3>
                <div className="ml-auto flex items-center gap-2 text-[10px] text-muted/50 font-mono">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    LISTENING
                </div>
            </div>

            <div className="space-y-3">
                <AnimatePresence>
                    {activities.length === 0 && (
                        <p className="text-center text-xs text-muted/30 py-4 uppercase tracking-widest">Waiting for events...</p>
                    )}
                    {activities.map((item) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -20, height: 0 }}
                            animate={{ opacity: 1, x: 0, height: 'auto' }}
                            exit={{ opacity: 0 }}
                            className="flex items-center justify-between p-3 rounded bg-white/5 hover:bg-white/10 transition-colors border border-white/5"
                        >
                            <div className="flex items-center gap-3">
                                {item.type === 'DEPOSIT' ? <Lock className="w-3 h-3 text-secondary" /> : <Terminal className="w-3 h-3 text-purple-400" />}
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-bold text-white uppercase tracking-wider">{item.type.replace('_', ' ')}</span>
                                    <span className="text-[9px] font-mono text-muted">{item.details}</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] font-mono text-muted/60">{item.hash}</p>
                                <p className="text-[9px] text-muted/40">{new Date(item.timestamp).toLocaleTimeString()}</p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default ActivityFeed;
