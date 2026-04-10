// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title CipherLinkIdentity
/// @notice On-chain public key registry for Se-Cure encrypted messaging
/// @dev Maps wallet addresses to their TweetNaCl X25519 public keys (base64 encoded)
contract CipherLinkIdentity {
    mapping(address => string) public publicKeys;
    mapping(address => uint256) public registeredAt;

    event KeyRegistered(address indexed user, string pubKey);
    event KeyUpdated(address indexed user, string newPubKey);

    /// @notice Register your public key (one-time action)
    /// @param _pubKey Base64-encoded X25519 public key
    function register(string calldata _pubKey) external {
        require(bytes(_pubKey).length > 0, "CipherLink: Empty key");
        require(bytes(publicKeys[msg.sender]).length == 0, "CipherLink: Already registered");
        publicKeys[msg.sender] = _pubKey;
        registeredAt[msg.sender] = block.timestamp;
        emit KeyRegistered(msg.sender, _pubKey);
    }

    /// @notice Update your registered public key (e.g. after key rotation)
    /// @param _newPubKey New base64-encoded X25519 public key
    function updateKey(string calldata _newPubKey) external {
        require(bytes(publicKeys[msg.sender]).length > 0, "CipherLink: Not registered");
        require(bytes(_newPubKey).length > 0, "CipherLink: Empty key");
        publicKeys[msg.sender] = _newPubKey;
        emit KeyUpdated(msg.sender, _newPubKey);
    }

    /// @notice Look up the public key of any address
    /// @param user Address to look up
    /// @return Base64-encoded public key string (empty if not registered)
    function getKey(address user) external view returns (string memory) {
        return publicKeys[user];
    }

    /// @notice Check if an address has registered a public key
    /// @param user Address to check
    /// @return true if registered
    function isRegistered(address user) external view returns (bool) {
        return bytes(publicKeys[user]).length > 0;
    }
}
