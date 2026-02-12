// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title VerifierRegistry — Trusted verifiers (journalists, organizations)
contract VerifierRegistry {
    struct Verifier {
        string name;
        string organization;
        bool active;
        uint256 registeredAt;
        uint256 verificationsCount;
    }

    address public owner;
    mapping(address => Verifier) public verifiers;
    address[] public verifierList;

    event VerifierRegistered(address indexed verifier, string name, string organization);
    event VerifierDeactivated(address indexed verifier);
    event VerifierActivated(address indexed verifier);
    event VerificationRecorded(address indexed verifier);

    error OnlyOwner();
    error AlreadyRegistered();
    error NotRegistered();

    modifier onlyOwner() {
        if (msg.sender != owner) revert OnlyOwner();
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerVerifier(address _verifier, string calldata _name, string calldata _organization) external onlyOwner {
        if (verifiers[_verifier].registeredAt != 0) revert AlreadyRegistered();

        verifiers[_verifier] = Verifier({
            name: _name,
            organization: _organization,
            active: true,
            registeredAt: block.timestamp,
            verificationsCount: 0
        });
        verifierList.push(_verifier);

        emit VerifierRegistered(_verifier, _name, _organization);
    }

    function deactivateVerifier(address _verifier) external onlyOwner {
        if (verifiers[_verifier].registeredAt == 0) revert NotRegistered();
        verifiers[_verifier].active = false;
        emit VerifierDeactivated(_verifier);
    }

    function activateVerifier(address _verifier) external onlyOwner {
        if (verifiers[_verifier].registeredAt == 0) revert NotRegistered();
        verifiers[_verifier].active = true;
        emit VerifierActivated(_verifier);
    }

    function recordVerification(address _verifier) external {
        if (verifiers[_verifier].registeredAt == 0) revert NotRegistered();
        verifiers[_verifier].verificationsCount++;
        emit VerificationRecorded(_verifier);
    }

    function isActiveVerifier(address _verifier) external view returns (bool) {
        return verifiers[_verifier].active && verifiers[_verifier].registeredAt != 0;
    }

    function getVerifierCount() external view returns (uint256) {
        return verifierList.length;
    }

    function getVerifier(address _verifier) external view returns (Verifier memory) {
        return verifiers[_verifier];
    }
}
