// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

/**
 * @title YieldBridge Vault
 * @notice Tokenized MMF vault on HashKey Chain.
 *         Users deposit USDT and receive ybUSDT (yield-bearing receipt tokens).
 *         The vault tracks real-world MMF yield via an oracle-updated exchange rate.
 * @dev Deployed on HashKey Chain (chainId 177 mainnet / 133 testnet)
 */
contract YieldBridgeVault is ERC20, Ownable, ReentrancyGuard, Pausable {
    using SafeERC20 for IERC20;

    // ─────────────────────────────────────────────────────────────
    // State
    // ─────────────────────────────────────────────────────────────

    IERC20 public immutable usdt;

    /// @notice USDT per ybUSDT, scaled to 1e18. Starts at 1:1 = 1e18.
    uint256 public exchangeRate;

    /// @notice Annualised yield in basis points (e.g. 490 = 4.90%)
    uint256 public yieldBps;

    /// @notice Timestamp of last exchange-rate update
    uint256 public lastRateUpdate;

    /// @notice Address authorised to update the exchange rate (oracle)
    address public oracle;

    /// @notice Total USDT locked in the vault
    uint256 public totalDeposited;

    /// @notice Deposit cap (0 = unlimited)
    uint256 public depositCap;

    /// @notice Minimum deposit amount in USDT (6 decimals)
    uint256 public minDeposit;

    /// @notice Withdrawal fee in basis points (e.g. 10 = 0.10%)
    uint256 public withdrawalFeeBps;

    /// @notice Accumulated fees available to owner
    uint256 public accumulatedFees;

    // ─────────────────────────────────────────────────────────────
    // Events
    // ─────────────────────────────────────────────────────────────

    event Deposited(address indexed user, uint256 usdtAmount, uint256 ybUsdtMinted);
    event Withdrawn(address indexed user, uint256 ybUsdtBurned, uint256 usdtReturned, uint256 fee);
    event ExchangeRateUpdated(uint256 oldRate, uint256 newRate, uint256 yieldBps);
    event OracleUpdated(address indexed oldOracle, address indexed newOracle);
    event DepositCapUpdated(uint256 newCap);
    event FeesCollected(address indexed to, uint256 amount);

    // ─────────────────────────────────────────────────────────────
    // Constructor
    // ─────────────────────────────────────────────────────────────

    constructor(
        address _usdt,
        address _oracle,
        uint256 _yieldBps,
        uint256 _depositCap,
        uint256 _minDeposit,
        uint256 _withdrawalFeeBps
    ) ERC20("YieldBridge USDT", "ybUSDT") Ownable(msg.sender) {
        require(_usdt    != address(0), "YB: zero USDT");
        require(_oracle  != address(0), "YB: zero oracle");
        require(_yieldBps <= 2000,      "YB: yield too high");
        require(_withdrawalFeeBps <= 100, "YB: fee too high");

        usdt              = IERC20(_usdt);
        oracle            = _oracle;
        yieldBps          = _yieldBps;
        depositCap        = _depositCap;
        minDeposit        = _minDeposit;
        withdrawalFeeBps  = _withdrawalFeeBps;
        exchangeRate      = 1e18; // 1 ybUSDT = 1 USDT at launch
        lastRateUpdate    = block.timestamp;
    }

    // ─────────────────────────────────────────────────────────────
    // User-facing functions
    // ─────────────────────────────────────────────────────────────

    /**
     * @notice Deposit USDT and receive ybUSDT receipt tokens.
     * @param usdtAmount Amount of USDT to deposit (6 decimals)
     */
    function deposit(uint256 usdtAmount) external nonReentrant whenNotPaused {
        require(usdtAmount >= minDeposit, "YB: below min deposit");
        if (depositCap > 0) {
            require(totalDeposited + usdtAmount <= depositCap, "YB: cap reached");
        }

        // Accrue yield before minting
        _accrueYield();

        // Scale USDT (6 dec) to 18 dec for rate math
        uint256 usdtScaled   = usdtAmount * 1e12;
        uint256 ybUsdtAmount = (usdtScaled * 1e18) / exchangeRate;

        usdt.safeTransferFrom(msg.sender, address(this), usdtAmount);
        totalDeposited += usdtAmount;

        _mint(msg.sender, ybUsdtAmount);
        emit Deposited(msg.sender, usdtAmount, ybUsdtAmount);
    }

    /**
     * @notice Burn ybUSDT and receive USDT + accrued yield.
     * @param ybUsdtAmount Amount of ybUSDT to burn
     */
    function withdraw(uint256 ybUsdtAmount) external nonReentrant whenNotPaused {
        require(ybUsdtAmount > 0,                   "YB: zero amount");
        require(balanceOf(msg.sender) >= ybUsdtAmount, "YB: insufficient balance");

        _accrueYield();

        // ybUSDT (18 dec) → USDT (6 dec)
        uint256 usdtScaled = (ybUsdtAmount * exchangeRate) / 1e18;
        uint256 usdtAmount = usdtScaled / 1e12;

        uint256 fee        = (usdtAmount * withdrawalFeeBps) / 10_000;
        uint256 netReturn  = usdtAmount - fee;

        accumulatedFees   += fee;
        totalDeposited     = totalDeposited > usdtAmount ? totalDeposited - usdtAmount : 0;

        _burn(msg.sender, ybUsdtAmount);
        usdt.safeTransfer(msg.sender, netReturn);

        emit Withdrawn(msg.sender, ybUsdtAmount, netReturn, fee);
    }

    // ─────────────────────────────────────────────────────────────
    // View helpers
    // ─────────────────────────────────────────────────────────────

    /// @notice Preview how much USDT a given ybUSDT amount is worth right now
    function previewWithdraw(uint256 ybUsdtAmount) external view returns (uint256 usdtNet, uint256 fee) {
        uint256 currentRate = _currentExchangeRate();
        uint256 usdtScaled  = (ybUsdtAmount * currentRate) / 1e18;
        uint256 gross       = usdtScaled / 1e12;
        fee    = (gross * withdrawalFeeBps) / 10_000;
        usdtNet = gross - fee;
    }

    /// @notice Preview how many ybUSDT tokens a USDT deposit mints
    function previewDeposit(uint256 usdtAmount) external view returns (uint256 ybUsdtAmount) {
        uint256 currentRate = _currentExchangeRate();
        uint256 usdtScaled  = usdtAmount * 1e12;
        ybUsdtAmount = (usdtScaled * 1e18) / currentRate;
    }

    /// @notice Current USDT value of a user's full ybUSDT balance
    function balanceInUsdt(address user) external view returns (uint256) {
        uint256 bal        = balanceOf(user);
        uint256 currentRate = _currentExchangeRate();
        return (bal * currentRate) / 1e18 / 1e12;
    }

    /// @notice APY in basis points
    function currentYieldBps() external view returns (uint256) {
        return yieldBps;
    }

    // ─────────────────────────────────────────────────────────────
    // Oracle / owner functions
    // ─────────────────────────────────────────────────────────────

    /**
     * @notice Oracle pushes a new exchange rate (USDT per ybUSDT, 1e18 scaled)
     * @param newRate New exchange rate
     * @param newYieldBps Updated annualised yield in bps
     */
    function updateExchangeRate(uint256 newRate, uint256 newYieldBps) external {
        require(msg.sender == oracle || msg.sender == owner(), "YB: not authorised");
        require(newRate >= exchangeRate, "YB: rate cannot decrease");
        require(newYieldBps <= 2000,     "YB: yield too high");

        emit ExchangeRateUpdated(exchangeRate, newRate, newYieldBps);
        exchangeRate   = newRate;
        yieldBps       = newYieldBps;
        lastRateUpdate = block.timestamp;
    }

    function setOracle(address newOracle) external onlyOwner {
        require(newOracle != address(0), "YB: zero address");
        emit OracleUpdated(oracle, newOracle);
        oracle = newOracle;
    }

    function setDepositCap(uint256 newCap) external onlyOwner {
        depositCap = newCap;
        emit DepositCapUpdated(newCap);
    }

    function setMinDeposit(uint256 newMin) external onlyOwner {
        minDeposit = newMin;
    }

    function setWithdrawalFee(uint256 newFeeBps) external onlyOwner {
        require(newFeeBps <= 100, "YB: fee too high");
        withdrawalFeeBps = newFeeBps;
    }

    function collectFees(address to) external onlyOwner {
        uint256 amount = accumulatedFees;
        accumulatedFees = 0;
        usdt.safeTransfer(to, amount);
        emit FeesCollected(to, amount);
    }

    function pause()   external onlyOwner { _pause();   }
    function unpause() external onlyOwner { _unpause(); }

    // ─────────────────────────────────────────────────────────────
    // Internal
    // ─────────────────────────────────────────────────────────────

    function _accrueYield() internal {
        uint256 elapsed     = block.timestamp - lastRateUpdate;
        if (elapsed == 0) return;
        // Continuous compounding approximation: rate * (1 + yieldBps/10000 * elapsed/365days)
        uint256 yieldFactor = (yieldBps * elapsed * 1e18) / (10_000 * 365 days);
        exchangeRate        = exchangeRate + (exchangeRate * yieldFactor) / 1e18;
        lastRateUpdate      = block.timestamp;
    }

    function _currentExchangeRate() internal view returns (uint256) {
        uint256 elapsed    = block.timestamp - lastRateUpdate;
        if (elapsed == 0) return exchangeRate;
        uint256 yieldFactor = (yieldBps * elapsed * 1e18) / (10_000 * 365 days);
        return exchangeRate + (exchangeRate * yieldFactor) / 1e18;
    }

    // Disable ERC20 decimals to use 18 (default)
    function decimals() public pure override returns (uint8) { return 18; }
}
