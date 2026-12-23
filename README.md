# Three Small Contracts — Hardhat 3 + TypeScript

Three Solidity smart contracts built and tested with **Hardhat 3**, **TypeScript**, **Mocha**, **Chai**, and **ethers.js**.

**Contracts:**
- **SavingsGroup** (`contracts/SavingsGroup.sol`) — Owner-managed savings group where approved members can deposit ETH, query `balanceOf(member)`, and emit events on each deposit.
- **ProduceLog** (`contracts/ProduceLog.sol`) — Agricultural delivery log storing `Delivery` structs (`farmer`, `kg`, `grade`, `timestamp`) in an on-chain array, restricted to approved collectors, emitting `DeliveryLogged`.
- **TicketSale** (`contracts/TicketSale.sol`) — Fixed-price ticket sale with a maximum ticket cap, payable `buy()`, and custom errors for sold-out states, wrong payment amounts, and overpayment refunds.

**Tech Stack:** Hardhat 3, Solidity 0.8.39, TypeScript, Mocha, Chai, ethers.js, pnpm

---

## Project Structure

```text
├── contracts/
│   ├── SavingsGroup.sol
│   ├── ProduceLog.sol
│   └── TicketSale.sol
├── test/
│   ├── SavingsGroup.test.ts
│   ├── ProduceLog.test.ts
│   └── TicketSale.test.ts
├── hardhat.config.ts
├── tsconfig.json
└── package.json
```

---

## Setup & Compilation

1. **Install dependencies:**
   ```bash
   pnpm install
   ```

2. **Compile the smart contracts:**
   ```bash
   pnpm hardhat compile
   ```

---

## Running Tests

Run the full Mocha + Chai test suite (covering both expected behavior and intentional revert cases):

```bash
pnpm hardhat test
```

To run an individual contract's test file:

```bash
pnpm hardhat test test/SavingsGroup.test.ts
pnpm hardhat test test/ProduceLog.test.ts
pnpm hardhat test test/TicketSale.test.ts
```

---

## Contract Overview & Security Features

| Contract | Key Functions | Access Control | Events & Custom Errors |
| :--- | :--- | :--- | :--- |
| **SavingsGroup** | `addMember(address)`, `deposit()`, `balanceOf(address)` | Only `owner` can add members; only registered members can deposit | Emits `MemberAdded` and `Deposited`; reverts with custom errors on unauthorized calls or zero deposits |
| **ProduceLog** | `setCollector(address, bool)`, `addDelivery(...)`, `deliveries(uint256)` | Only `owner` can approve collectors; only approved collectors can log deliveries | Emits `CollectorApproved` and `DeliveryLogged`; reverts with custom errors for unapproved callers |
| **TicketSale** | `buy()`, `ticketPrice()`, `maxTickets()`, `ticketsSold()` | Public payable purchase bounded by `maxTickets` and exact `ticketPrice` | Emits `TicketPurchased`; reverts with custom errors when sold out or when `msg.value` is invalid |
