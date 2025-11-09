// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title 口コミハッシュ一括書き込み（イベント方式）
contract ReviewHashLogger {
    /// @notice 口コミ1件ぶんのログ（idで検索しやすいよう indexed）
    event ReviewHash(uint256 indexed id, bytes32 hash);

    /// @dev ids[i] と hashes[i] の配列長は一致させる
    function logHashes(uint256[] calldata ids, bytes32[] calldata hashes) external {
        require(ids.length == hashes.length, "length mismatch");
        for (uint256 i = 0; i < ids.length; i++) {
            emit ReviewHash(ids[i], hashes[i]);
        }
    }
}
