// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/VerifierRegistry.sol";
import "../src/TruthRegistry.sol";
import "../src/WhistleblowerVault.sol";

contract Deploy is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        vm.startBroadcast(deployerKey);

        VerifierRegistry verifierReg = new VerifierRegistry();
        TruthRegistry truthReg = new TruthRegistry(address(verifierReg));
        WhistleblowerVault vault = new WhistleblowerVault(address(truthReg));

        vm.stopBroadcast();

        console.log("VerifierRegistry:", address(verifierReg));
        console.log("TruthRegistry:", address(truthReg));
        console.log("WhistleblowerVault:", address(vault));
    }
}
