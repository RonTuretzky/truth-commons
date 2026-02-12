// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title WhistleblowerVault — Anonymous reward/protection mechanism
/// @notice Uses merkle proofs for anonymous reward claims
contract WhistleblowerVault {
    struct RewardPool {
        uint256 amount;
        uint8 category; // maps to TruthRegistry.Category
        address depositor;
        uint256 createdAt;
        bool active;
    }

    struct TimeLock {
        bytes32 dataHash;
        uint256 unlockTime;
        address revealer;
        bool revealed;
    }

    uint256 public nextPoolId;
    mapping(uint256 => RewardPool) public pools;
    mapping(bytes32 => bool) public claimedLeaves;

    // Merkle root for each evidence set (set by owner after evidence is verified)
    mapping(uint256 => bytes32) public evidenceMerkleRoots;

    // Time-locked reveals
    uint256 public nextTimeLockId;
    mapping(uint256 => TimeLock) public timeLocks;

    address public owner;
    address public truthRegistry;

    event RewardDeposited(uint256 indexed poolId, uint8 category, uint256 amount);
    event RewardClaimed(uint256 indexed poolId, uint256 amount);
    event MerkleRootSet(uint256 indexed poolId, bytes32 root);
    event TimeLockCreated(uint256 indexed id, uint256 unlockTime);
    event TimeLockRevealed(uint256 indexed id);

    error OnlyOwner();
    error InvalidProof();
    error AlreadyClaimed();
    error PoolInactive();
    error NotYetUnlocked();
    error AlreadyRevealed();
    error InsufficientDeposit();

    modifier onlyOwner() {
        if (msg.sender != owner) revert OnlyOwner();
        _;
    }

    constructor(address _truthRegistry) {
        owner = msg.sender;
        truthRegistry = _truthRegistry;
    }

    /// @notice Deposit rewards for a specific evidence category
    function depositReward(uint8 _category) external payable returns (uint256 poolId) {
        if (msg.value == 0) revert InsufficientDeposit();

        poolId = nextPoolId++;
        pools[poolId] = RewardPool({
            amount: msg.value,
            category: _category,
            depositor: msg.sender,
            createdAt: block.timestamp,
            active: true
        });

        emit RewardDeposited(poolId, _category, msg.value);
    }

    /// @notice Set merkle root for a reward pool (owner sets after evidence verification)
    function setMerkleRoot(uint256 _poolId, bytes32 _root) external onlyOwner {
        evidenceMerkleRoots[_poolId] = _root;
        emit MerkleRootSet(_poolId, _root);
    }

    /// @notice Claim reward anonymously using merkle proof
    /// @param _poolId The reward pool to claim from
    /// @param _leaf The leaf (hash of evidence proof hash + claimant secret)
    /// @param _proof Merkle proof siblings
    function claimReward(
        uint256 _poolId,
        bytes32 _leaf,
        bytes32[] calldata _proof
    ) external {
        RewardPool storage pool = pools[_poolId];
        if (!pool.active) revert PoolInactive();
        if (claimedLeaves[_leaf]) revert AlreadyClaimed();

        bytes32 root = evidenceMerkleRoots[_poolId];
        if (!_verifyMerkleProof(_proof, root, _leaf)) revert InvalidProof();

        claimedLeaves[_leaf] = true;
        uint256 amount = pool.amount;
        pool.amount = 0;
        pool.active = false;

        (bool sent, ) = msg.sender.call{value: amount}("");
        require(sent, "Transfer failed");

        emit RewardClaimed(_poolId, amount);
    }

    /// @notice Create a time-locked reveal for legal proceedings
    function createTimeLock(bytes32 _dataHash, uint256 _unlockTime) external returns (uint256 id) {
        id = nextTimeLockId++;
        timeLocks[id] = TimeLock({
            dataHash: _dataHash,
            unlockTime: _unlockTime,
            revealer: msg.sender,
            revealed: false
        });

        emit TimeLockCreated(id, _unlockTime);
    }

    /// @notice Reveal time-locked data after unlock time
    function revealTimeLock(uint256 _id) external {
        TimeLock storage tl = timeLocks[_id];
        if (block.timestamp < tl.unlockTime) revert NotYetUnlocked();
        if (tl.revealed) revert AlreadyRevealed();

        tl.revealed = true;
        emit TimeLockRevealed(_id);
    }

    function _verifyMerkleProof(
        bytes32[] calldata proof,
        bytes32 root,
        bytes32 leaf
    ) internal pure returns (bool) {
        bytes32 computedHash = leaf;
        for (uint256 i = 0; i < proof.length; i++) {
            bytes32 proofElement = proof[i];
            if (computedHash <= proofElement) {
                computedHash = keccak256(abi.encodePacked(computedHash, proofElement));
            } else {
                computedHash = keccak256(abi.encodePacked(proofElement, computedHash));
            }
        }
        return computedHash == root;
    }
}
