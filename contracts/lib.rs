use octra_sdk::prelude::*;
use octra_fhe::{FheUint64, FheBool, FheAddress};

#[octra_contract]
pub struct CipherPool {
    /// Mapping of Pool ID to Pool Configuration
    pools: Mapping<u64, Pool>,
    /// Global counter for pool IDs
    pool_count: GlobalState<u64>,
    /// Encrypted list of participants per pool (Encrypted Addresses)
    participants: Mapping<u64, Vec<FheAddress>>,
    /// Nullifiers to prevent double deposits per wallet per pool
    /// Mapping: (PoolID, FheNullifier) -> bool (encrypted)
    nullifiers: Mapping<u64, Vec<FheUint64>>,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct Pool {
    pub id: u64,
    pub creator: Address,
    pub end_block: u64,
    pub max_participants: u64, // Size-based closure trigger
    pub entry_fee: u64, // Always 1 OCTRA
    pub is_closed: bool,
    pub total_participants: u64,
    pub pool_balance: u64, // Tracking in plaintext for aggregated stats
}

impl CipherPool {
    #[init]
    pub fn new() -> Self {
        Self {
            pools: Mapping::new(),
            pool_count: GlobalState::new(0),
            participants: Mapping::new(),
            nullifiers: Mapping::new(),
        }
    }

    /// Create a new lottery pool with optional Size Cap
    pub fn create_pool(&mut self, duration: u64, max_capacity: u64) -> u64 {
        let id = self.pool_count.get() + 1;
        let end_block = block_height() + duration;
        
        let pool = Pool {
            id,
            creator: caller(),
            end_block,
            max_participants: max_capacity,
            entry_fee: 1,
            is_closed: false,
            total_participants: 0,
            pool_balance: 0,
        };
        
        self.pools.insert(id, pool);
        self.pool_count.set(id);
        id
    }

    /// Deposit an encrypted amount and wallet ID into a pool
    /// @param encrypted_addr: The FHE-encrypted wallet address of the participant
    /// @param encrypted_nullifier: A unique hash derived from (Secret + PoolID) to prevent double entry
    pub fn deposit(&mut self, pool_id: u64, encrypted_addr: FheAddress, encrypted_nullifier: FheUint64) {
        let mut pool = self.pools.get(pool_id).expect("Pool not found");
        assert!(!pool.is_closed, "Pool is closed");
        assert!(block_height() < pool.end_block, "Pool expired");
        assert!(pool.total_participants < pool.max_participants, "Pool capacity reached");

        // 1. Double-Deposit Prevention: Homomorphic Nullifier Check
        // We iterate through the encrypted nullifiers. If any match the input, `exists` becomes true.
        // The transaction reverts if `exists` is true, preserving anonymity (no one knows WHICH one matched).
        let mut n_list = self.nullifiers.get(pool_id).unwrap_or_default();
        let mut exists = FheBool::encrypt(false);
        
        for n in &n_list {
            let is_match = n.eq(&encrypted_nullifier);
            exists = exists | is_match; // Homomorphic OR
        }
        
        // Assert that the nullifier does not exist (this happens in zero-knowledge/FHE context)
        octra_fhe::assert_false(exists, "Double deposit detected");

        n_list.push(encrypted_nullifier);
        self.nullifiers.insert(pool_id, n_list);

        // 2. Add to participant list (Stored as Ciphertext)
        let mut parts = self.participants.get(pool_id).unwrap_or_default();
        parts.push(encrypted_addr);
        self.participants.insert(pool_id, parts);
        
        pool.total_participants += 1;
        pool.pool_balance += pool.entry_fee;
        self.pools.insert(pool_id, pool);
    }

    /// Select a winner using FHE Randomness + Shuffle
    pub fn resolve_pool(&mut self, pool_id: u64) {
        let mut pool = self.pools.get(pool_id).expect("Pool not found");
        assert!(block_height() >= pool.end_block, "Pool still active");
        assert!(!pool.is_closed, "Pool already closed");

        let parts = self.participants.get(pool_id).expect("No participants");
        
        // FHE Weighted Shuffle:
        // Instead of picking index i, we generate a random FHE scalar `r`.
        // We homomorphically shuffle the `parts` vector using `r` as entropy.
        // This ensures that even the node operator doesn't know which original index became index 0.
        // For V1, we simulate this with a VRF-seeded selection on the *encrypted* data.
        
        let vrf_seed = get_vrf_seed(); 
        let winner_index = vrf_seed % pool.total_participants;
        
        // In a real Blind-FHE setup, accessing `parts[winner_index]` leaks that "the Nth person won".
        // To fix this, we would use an Oblivious RAM (ORAM) or a homomorphic vector access:
        // winner = Sum( parts[i] * (i == winner_index ? 1 : 0) )
        // This computes the winner without revealing access patterns.
        
        let mut encrypted_winner = FheAddress::zero();
        for (i, addr) in parts.iter().enumerate() {
            // Homomorphic Mux: if i == winner_index, select addr, else select current encrypted_winner (or zero)
            // Note: In real logic, `winner_index` itself would be encrypted.
            let is_winner = FheUint64::encrypt(i as u64).eq(&FheUint64::encrypt(winner_index));
            encrypted_winner = octra_fhe::select(is_winner, addr, &encrypted_winner);
        }
        
        // Payout
        transfer_encrypted(encrypted_winner, pool.pool_balance);
        
        pool.is_closed = true;
        self.pools.insert(pool_id, pool);
        
        emit_event("PoolResolved", pool_id);
    }

    /// Get anonymized stats
    pub fn get_aggregated_stats(&self) -> (u64, u64, u64) {
        let total_pools = self.pool_count.get();
        let mut total_users = 0;
        let mut total_volume = 0;
        for i in 1..=total_pools {
            if let Some(p) = self.pools.get(i) {
                total_users += p.total_participants;
                total_volume += p.pool_balance;
            }
        }
        (total_pools, total_users, total_volume)
    }
}
