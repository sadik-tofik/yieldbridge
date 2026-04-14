// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title RWA Attestation Registry
 * @notice Records on-chain proof that the vault's deposits are backed
 *         by real-world Money Market Fund assets. Attestations are
 *         published periodically by the authorised attester (e.g. auditor).
 */
contract RWAAttestationRegistry is Ownable {

    struct Attestation {
        uint256 timestamp;
        uint256 totalNavUsdt;       // Total NAV in USDT (6 dec)
        uint256 totalVaultDeposits; // Mirror of vault's totalDeposited
        bytes32 documentHash;       // keccak256 of PDF proof document
        string  documentUri;        // IPFS / HTTPS URI of backing proof
        address attester;
        bool    valid;
    }

    mapping(uint256 => Attestation) public attestations;
    uint256 public attestationCount;

    address public authorisedAttester;

    event AttestationPublished(
        uint256 indexed id,
        uint256 totalNavUsdt,
        uint256 totalVaultDeposits,
        bytes32 documentHash,
        string  documentUri
    );
    event AttestationRevoked(uint256 indexed id);
    event AttesterUpdated(address indexed oldAttester, address indexed newAttester);

    constructor(address _attester) Ownable(msg.sender) {
        require(_attester != address(0), "RA: zero address");
        authorisedAttester = _attester;
    }

    // ─────────────────────────────────────────────────────────────
    // Publish / revoke
    // ─────────────────────────────────────────────────────────────

    function publishAttestation(
        uint256 totalNavUsdt,
        uint256 totalVaultDeposits,
        bytes32 documentHash,
        string calldata documentUri
    ) external returns (uint256 id) {
        require(msg.sender == authorisedAttester || msg.sender == owner(), "RA: not authorised");
        require(bytes(documentUri).length > 0, "RA: empty URI");

        id = attestationCount++;
        attestations[id] = Attestation({
            timestamp:          block.timestamp,
            totalNavUsdt:       totalNavUsdt,
            totalVaultDeposits: totalVaultDeposits,
            documentHash:       documentHash,
            documentUri:        documentUri,
            attester:           msg.sender,
            valid:              true
        });

        emit AttestationPublished(id, totalNavUsdt, totalVaultDeposits, documentHash, documentUri);
    }

    function revokeAttestation(uint256 id) external onlyOwner {
        require(id < attestationCount, "RA: invalid id");
        attestations[id].valid = false;
        emit AttestationRevoked(id);
    }

    // ─────────────────────────────────────────────────────────────
    // Views
    // ─────────────────────────────────────────────────────────────

    function latestAttestation() external view returns (Attestation memory) {
        require(attestationCount > 0, "RA: no attestations");
        return attestations[attestationCount - 1];
    }

    function collateralisationRatio() external view returns (uint256 ratioBps) {
        if (attestationCount == 0) return 0;
        Attestation memory a = attestations[attestationCount - 1];
        if (a.totalVaultDeposits == 0) return 10_000;
        ratioBps = (a.totalNavUsdt * 10_000) / a.totalVaultDeposits;
    }

    function setAuthorisedAttester(address newAttester) external onlyOwner {
        require(newAttester != address(0), "RA: zero address");
        emit AttesterUpdated(authorisedAttester, newAttester);
        authorisedAttester = newAttester;
    }
}
