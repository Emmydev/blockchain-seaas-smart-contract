
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract RecordStore {
    event RecordSet(bytes32 indexed key, string value, address indexed by);

    mapping(bytes32 => string) private store;

    function setRecord(bytes32 key, string calldata value) external {
        store[key] = value;
        emit RecordSet(key, value, msg.sender);
    }

    function getRecord(bytes32 key) external view returns (string memory) {
        return store[key];
    }

    // helper to hash human-readable keys
    function toKey(string calldata raw) external pure returns (bytes32) {
        return keccak256(abi.encodePacked(raw));
    }
}
