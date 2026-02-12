// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title TruthRegistry — On-chain registry for TLS Notary evidence
/// @notice Only proof hashes are stored. No identity information touches the chain.
contract TruthRegistry {
    enum Category { Harassment, Fraud, Abuse, Corruption, Other }
    enum Status { Submitted, Verified, Published, Challenged }

    struct Evidence {
        bytes32 proofHash;
        Category category;
        string redactedDescription;
        Status status;
        uint256 submittedAt;
        address verifiedBy;
    }

    uint256 public nextId;
    mapping(uint256 => Evidence) public evidence;
    mapping(bytes32 => bool) public proofHashExists;

    // Verifier registry reference
    address public verifierRegistry;
    address public owner;

    event EvidenceSubmitted(uint256 indexed id, bytes32 indexed proofHash, Category category);
    event EvidenceVerified(uint256 indexed id, address indexed verifier);
    event EvidencePublished(uint256 indexed id);
    event EvidenceChallenged(uint256 indexed id, address indexed challenger);

    error DuplicateProofHash();
    error InvalidEvidence();
    error NotVerifier();
    error InvalidStatusTransition();
    error OnlyOwner();

    modifier onlyOwner() {
        if (msg.sender != owner) revert OnlyOwner();
        _;
    }

    constructor(address _verifierRegistry) {
        verifierRegistry = _verifierRegistry;
        owner = msg.sender;
    }

    /// @notice Submit evidence. Caller identity is NOT stored — only the proof hash.
    function submitEvidence(
        bytes32 _proofHash,
        Category _category,
        string calldata _redactedDescription
    ) external returns (uint256 id) {
        if (_proofHash == bytes32(0)) revert InvalidEvidence();
        if (proofHashExists[_proofHash]) revert DuplicateProofHash();

        id = nextId++;
        evidence[id] = Evidence({
            proofHash: _proofHash,
            category: _category,
            redactedDescription: _redactedDescription,
            status: Status.Submitted,
            submittedAt: block.timestamp,
            verifiedBy: address(0)
        });
        proofHashExists[_proofHash] = true;

        emit EvidenceSubmitted(id, _proofHash, _category);
    }

    /// @notice Verify evidence — only registered verifiers
    function verifyEvidence(uint256 _id) external {
        if (!_isVerifier(msg.sender)) revert NotVerifier();
        Evidence storage e = evidence[_id];
        if (e.status != Status.Submitted) revert InvalidStatusTransition();

        e.status = Status.Verified;
        e.verifiedBy = msg.sender;

        emit EvidenceVerified(_id, msg.sender);
    }

    /// @notice Publish verified evidence
    function publishEvidence(uint256 _id) external {
        if (!_isVerifier(msg.sender)) revert NotVerifier();
        Evidence storage e = evidence[_id];
        if (e.status != Status.Verified) revert InvalidStatusTransition();

        e.status = Status.Published;
        emit EvidencePublished(_id);
    }

    /// @notice Challenge published evidence
    function challengeEvidence(uint256 _id) external {
        Evidence storage e = evidence[_id];
        if (e.status != Status.Published) revert InvalidStatusTransition();

        e.status = Status.Challenged;
        emit EvidenceChallenged(_id, msg.sender);
    }

    function setVerifierRegistry(address _registry) external onlyOwner {
        verifierRegistry = _registry;
    }

    function getEvidence(uint256 _id) external view returns (Evidence memory) {
        return evidence[_id];
    }

    function _isVerifier(address _addr) internal view returns (bool) {
        (bool success, bytes memory data) = verifierRegistry.staticcall(
            abi.encodeWithSignature("isActiveVerifier(address)", _addr)
        );
        return success && abi.decode(data, (bool));
    }
}
