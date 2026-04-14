// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockUSDT is ERC20 {
    uint8 private _decimals = 6;

    constructor() ERC20("Test USDT", "USDT") {
        _mint(msg.sender, 1_000_000 * 10 ** 6);
    }

    function decimals() public view override returns (uint8) {
        return _decimals;
    }

    // Anyone can mint 10,000 USDT for testing
    function faucet() external {
        _mint(msg.sender, 10_000 * 10 ** 6);
    }
}
