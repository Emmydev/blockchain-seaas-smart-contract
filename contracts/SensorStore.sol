// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract SensorStore {
    event SensorHashSaved(string sensorId, bytes32 dataHash, address indexed by);

    mapping(string => bytes32) private sensorHashes;
    string[] private sensorIds; // track all keys

    function saveHash(string calldata sensorId, bytes32 dataHash) external {
        // if it's a new sensorId, track it
        if (sensorHashes[sensorId] == bytes32(0)) {
            sensorIds.push(sensorId);
        }

        sensorHashes[sensorId] = dataHash;
        emit SensorHashSaved(sensorId, dataHash, msg.sender);
    }

    function getHash(string calldata sensorId) external view returns (bytes32) {
        return sensorHashes[sensorId];
    }

    // 🔥 fetch all records
    function getAllRecords() external view returns (string[] memory ids, bytes32[] memory hashes) {
        uint256 length = sensorIds.length;
        ids = new string[](length);
        hashes = new bytes32[](length);

        for (uint256 i = 0; i < length; i++) {
            string memory id = sensorIds[i];
            ids[i] = id;
            hashes[i] = sensorHashes[id];
        }
    }

    function getSensorCount() external view returns (uint256) {
        return sensorIds.length;
    }
}
