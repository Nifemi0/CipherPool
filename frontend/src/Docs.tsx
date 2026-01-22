import React from 'react';
import { Shield, Lock, Cpu, Globe, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Docs: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen pb-20 px-4 md:px-8 max-w-4xl mx-auto pt-20">
            <button
                onClick={() => navigate('/')}
                className="flex items-center gap-2 text-muted hover:text-white transition-colors mb-12 uppercase text-[10px] font-bold tracking-[0.2em]"
            >
                <ArrowLeft className="w-3 h-3" />
                Back to Dashboard
            </button>

            <header className="mb-20">
                <h1 className="text-4xl font-bold mb-4 tracking-tighter">Technical Documentation</h1>
                <p className="text-muted text-lg leading-relaxed">
                    CipherPool is a non-custodial privacy protocol built on Octra's Hyper-FHE primitives.
                </p>
            </header>

            <div className="space-y-20">
                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <Shield className="text-secondary w-5 h-5" />
                        <h2 className="text-xl font-bold uppercase tracking-tight">Protocol Overview</h2>
                    </div>
                    <div className="prose prose-invert max-w-none text-muted leading-relaxed space-y-4">
                        <p>
                            Traditional on-chain lotteries expose participant addresses, deposit amounts, and winning history. CipherPool eliminates this metadata leakage by performing all logic inside homomorphic ciphertexts.
                        </p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong>Zero Disclosure:</strong> Identities are encrypted via client-side WebCrypto.</li>
                            <li><strong>Computation Confidentiality:</strong> Winner selection logic is executed by Octra nodes without decryption.</li>
                            <li><strong>Automated Settlement:</strong> Payouts are triggered by encrypted signals.</li>
                        </ul>
                    </div>
                </section>

                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <Cpu className="text-secondary w-5 h-5" />
                        <h2 className="text-xl font-bold uppercase tracking-tight">FHE Primitive Set</h2>
                    </div>
                    <div className="glass-card p-8 font-mono text-xs leading-relaxed text-muted space-y-2">
                        <p className="text-white">// Octra HFHE Logic Gate</p>
                        <p>Circuit_ID: 0x82f2...91a</p>
                        <p>Gate: Homomorphic_Shuffle_v4</p>
                        <p>Complexity: O(n log n) in CipherContext</p>
                        <p>SecurityLevel: 256-bit Post-Quantum</p>
                    </div>
                </section>

                <section>
                    <div className="flex items-center gap-3 mb-6">
                        <Globe className="text-secondary w-5 h-5" />
                        <h2 className="text-xl font-bold uppercase tracking-tight">Network Architecture</h2>
                    </div>
                    <p className="text-muted leading-relaxed">
                        CipherPool utilizes a decentralized set of relayers to manage encrypted state transitions. These relayers never see the plaintext values but verify the integrity of the ZK-proofs attached to each FHE operation.
                    </p>
                </section>
            </div>

            <footer className="mt-40 pt-12 border-t border-white/5 text-center">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted opacity-40">
                    Protocol Version: 1.0.2 / Security Audit: Pending
                </p>
            </footer>
        </div>
    );
};

export default Docs;
