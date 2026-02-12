// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/TruthRegistry.sol";
import "../src/VerifierRegistry.sol";
import "../src/WhistleblowerVault.sol";

contract TruthCommonsTest is Test {
    TruthRegistry public registry;
    VerifierRegistry public verifierReg;
    WhistleblowerVault public vault;

    address owner = address(this);
    address verifier1 = address(0x1);
    address submitter = address(0x2);
    address claimer = address(0x3);

    function setUp() public {
        verifierReg = new VerifierRegistry();
        registry = new TruthRegistry(address(verifierReg));
        vault = new WhistleblowerVault(address(registry));

        verifierReg.registerVerifier(verifier1, "Alice Reporter", "News Org");
    }

    // ─── VerifierRegistry ───

    function test_registerVerifier() public view {
        assertTrue(verifierReg.isActiveVerifier(verifier1));
        VerifierRegistry.Verifier memory v = verifierReg.getVerifier(verifier1);
        assertEq(v.name, "Alice Reporter");
        assertEq(v.organization, "News Org");
    }

    function test_deactivateVerifier() public {
        verifierReg.deactivateVerifier(verifier1);
        assertFalse(verifierReg.isActiveVerifier(verifier1));
    }

    function test_reactivateVerifier() public {
        verifierReg.deactivateVerifier(verifier1);
        verifierReg.activateVerifier(verifier1);
        assertTrue(verifierReg.isActiveVerifier(verifier1));
    }

    function test_revert_duplicateVerifier() public {
        vm.expectRevert(VerifierRegistry.AlreadyRegistered.selector);
        verifierReg.registerVerifier(verifier1, "Dup", "Dup");
    }

    function test_revert_onlyOwnerRegister() public {
        vm.prank(submitter);
        vm.expectRevert(VerifierRegistry.OnlyOwner.selector);
        verifierReg.registerVerifier(address(0x99), "X", "Y");
    }

    // ─── TruthRegistry ───

    function test_submitEvidence() public {
        bytes32 hash = keccak256("proof1");
        vm.prank(submitter);
        uint256 id = registry.submitEvidence(hash, TruthRegistry.Category.Harassment, "Redacted DM evidence");

        TruthRegistry.Evidence memory e = registry.getEvidence(id);
        assertEq(e.proofHash, hash);
        assertEq(uint8(e.category), uint8(TruthRegistry.Category.Harassment));
        assertEq(uint8(e.status), uint8(TruthRegistry.Status.Submitted));
    }

    function test_revert_duplicateProof() public {
        bytes32 hash = keccak256("proof1");
        vm.prank(submitter);
        registry.submitEvidence(hash, TruthRegistry.Category.Fraud, "desc");

        vm.prank(submitter);
        vm.expectRevert(TruthRegistry.DuplicateProofHash.selector);
        registry.submitEvidence(hash, TruthRegistry.Category.Fraud, "desc2");
    }

    function test_revert_zeroHash() public {
        vm.prank(submitter);
        vm.expectRevert(TruthRegistry.InvalidEvidence.selector);
        registry.submitEvidence(bytes32(0), TruthRegistry.Category.Other, "");
    }

    function test_verifyEvidence() public {
        bytes32 hash = keccak256("proof2");
        vm.prank(submitter);
        uint256 id = registry.submitEvidence(hash, TruthRegistry.Category.Abuse, "desc");

        vm.prank(verifier1);
        registry.verifyEvidence(id);

        TruthRegistry.Evidence memory e = registry.getEvidence(id);
        assertEq(uint8(e.status), uint8(TruthRegistry.Status.Verified));
        assertEq(e.verifiedBy, verifier1);
    }

    function test_revert_nonVerifier() public {
        bytes32 hash = keccak256("proof3");
        vm.prank(submitter);
        uint256 id = registry.submitEvidence(hash, TruthRegistry.Category.Corruption, "desc");

        vm.prank(submitter);
        vm.expectRevert(TruthRegistry.NotVerifier.selector);
        registry.verifyEvidence(id);
    }

    function test_publishEvidence() public {
        bytes32 hash = keccak256("proof4");
        vm.prank(submitter);
        uint256 id = registry.submitEvidence(hash, TruthRegistry.Category.Other, "desc");

        vm.prank(verifier1);
        registry.verifyEvidence(id);

        vm.prank(verifier1);
        registry.publishEvidence(id);

        assertEq(uint8(registry.getEvidence(id).status), uint8(TruthRegistry.Status.Published));
    }

    function test_challengeEvidence() public {
        bytes32 hash = keccak256("proof5");
        vm.prank(submitter);
        uint256 id = registry.submitEvidence(hash, TruthRegistry.Category.Fraud, "desc");

        vm.prank(verifier1);
        registry.verifyEvidence(id);
        vm.prank(verifier1);
        registry.publishEvidence(id);

        registry.challengeEvidence(id);
        assertEq(uint8(registry.getEvidence(id).status), uint8(TruthRegistry.Status.Challenged));
    }

    function test_revert_invalidTransition() public {
        bytes32 hash = keccak256("proof6");
        vm.prank(submitter);
        uint256 id = registry.submitEvidence(hash, TruthRegistry.Category.Other, "desc");

        vm.prank(verifier1);
        vm.expectRevert(TruthRegistry.InvalidStatusTransition.selector);
        registry.publishEvidence(id); // can't skip verify
    }

    // ─── WhistleblowerVault ───

    function test_depositReward() public {
        uint256 poolId = vault.depositReward{value: 1 ether}(0);
        (uint256 amount, uint8 cat,,, bool active) = vault.pools(poolId);
        assertEq(amount, 1 ether);
        assertEq(cat, 0);
        assertTrue(active);
    }

    function test_revert_zeroDeposit() public {
        vm.expectRevert(WhistleblowerVault.InsufficientDeposit.selector);
        vault.depositReward{value: 0}(0);
    }

    function test_claimReward_merkleProof() public {
        // Setup: deposit reward
        uint256 poolId = vault.depositReward{value: 1 ether}(0);

        // Build a simple 2-leaf merkle tree
        bytes32 leaf1 = keccak256(abi.encodePacked(keccak256("evidence1"), bytes32(uint256(1))));
        bytes32 leaf2 = keccak256(abi.encodePacked(keccak256("evidence2"), bytes32(uint256(2))));
        bytes32 root;
        if (leaf1 <= leaf2) {
            root = keccak256(abi.encodePacked(leaf1, leaf2));
        } else {
            root = keccak256(abi.encodePacked(leaf2, leaf1));
        }

        vault.setMerkleRoot(poolId, root);

        // Claim with proof
        bytes32[] memory proof = new bytes32[](1);
        proof[0] = leaf2;

        vm.deal(claimer, 0);
        vm.prank(claimer);
        vault.claimReward(poolId, leaf1, proof);

        assertEq(claimer.balance, 1 ether);
    }

    function test_revert_doubleClaim() public {
        uint256 poolId = vault.depositReward{value: 1 ether}(0);

        bytes32 leaf1 = keccak256(abi.encodePacked(keccak256("ev1"), bytes32(uint256(1))));
        bytes32 leaf2 = keccak256(abi.encodePacked(keccak256("ev2"), bytes32(uint256(2))));
        bytes32 root;
        if (leaf1 <= leaf2) {
            root = keccak256(abi.encodePacked(leaf1, leaf2));
        } else {
            root = keccak256(abi.encodePacked(leaf2, leaf1));
        }
        vault.setMerkleRoot(poolId, root);

        bytes32[] memory proof = new bytes32[](1);
        proof[0] = leaf2;

        vm.prank(claimer);
        vault.claimReward(poolId, leaf1, proof);

        vm.prank(claimer);
        vm.expectRevert(WhistleblowerVault.PoolInactive.selector);
        vault.claimReward(poolId, leaf1, proof);
    }

    function test_timeLock() public {
        bytes32 dataHash = keccak256("secret data");
        uint256 unlockTime = block.timestamp + 30 days;

        uint256 id = vault.createTimeLock(dataHash, unlockTime);
        (bytes32 h, uint256 ut,, bool revealed) = vault.timeLocks(id);
        assertEq(h, dataHash);
        assertEq(ut, unlockTime);
        assertFalse(revealed);

        // Can't reveal early
        vm.expectRevert(WhistleblowerVault.NotYetUnlocked.selector);
        vault.revealTimeLock(id);

        // Warp and reveal
        vm.warp(unlockTime + 1);
        vault.revealTimeLock(id);
        (,,, revealed) = vault.timeLocks(id);
        assertTrue(revealed);
    }

    function test_revert_doubleReveal() public {
        uint256 id = vault.createTimeLock(keccak256("x"), block.timestamp);
        vault.revealTimeLock(id);

        vm.expectRevert(WhistleblowerVault.AlreadyRevealed.selector);
        vault.revealTimeLock(id);
    }
}
