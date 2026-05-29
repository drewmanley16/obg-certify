// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * OBG Credential — soulbound ERC-721 for Oregon Blockchain Group course completions.
 * Tokens are non-transferable after minting (soulbound).
 */
contract OBGCredential is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    mapping(address => bool) public minters;

    struct CredentialData {
        string studentName;
        string courseName;
        uint256 issueDate;
        string credentialId;
    }

    mapping(uint256 => CredentialData) public credentials;

    event CredentialMinted(
        uint256 indexed tokenId,
        address indexed recipient,
        string credentialId,
        string studentName
    );

    modifier onlyMinter() {
        require(minters[msg.sender] || msg.sender == owner(), "Not authorized minter");
        _;
    }

    constructor() ERC721("OBG Education Credential", "OBGEDU") Ownable(msg.sender) {
        minters[msg.sender] = true;
    }

    function addMinter(address minter) external onlyOwner {
        minters[minter] = true;
    }

    function removeMinter(address minter) external onlyOwner {
        minters[minter] = false;
    }

    function mintCredential(
        address recipient,
        string calldata tokenURI_,
        string calldata studentName,
        string calldata courseName,
        string calldata credentialId
    ) external onlyMinter returns (uint256) {
        uint256 tokenId = ++_nextTokenId;

        _safeMint(recipient, tokenId);
        _setTokenURI(tokenId, tokenURI_);

        credentials[tokenId] = CredentialData({
            studentName: studentName,
            courseName: courseName,
            issueDate: block.timestamp,
            credentialId: credentialId
        });

        emit CredentialMinted(tokenId, recipient, credentialId, studentName);
        return tokenId;
    }

    // Soulbound: block all transfers except minting (from == address(0))
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal override returns (address) {
        address from = _ownerOf(tokenId);
        require(from == address(0), "OBGCredential: credentials are non-transferable");
        return super._update(to, tokenId, auth);
    }

    function totalSupply() external view returns (uint256) {
        return _nextTokenId;
    }
}
