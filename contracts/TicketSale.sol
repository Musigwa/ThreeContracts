// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract TicketSale {
    uint256 public ticketPrice;
    uint256 public maxTickets;
    uint256 public ticketsSold;

    event TicketPurchased(address indexed buyer, uint256 quantity, uint256 totalCost);

    error SoldOut();
    error WrongAmount(uint256 provided, uint256 required);
    error TooManyTickets(uint256 requested, uint256 remaining);

    constructor(uint256 _ticketPrice, uint256 _maxTickets) {
        ticketPrice = _ticketPrice;
        maxTickets = _maxTickets;
    }

    function buy(uint256 quantity) external payable {
        uint256 totalCost = quantity * ticketPrice;

        if (ticketsSold + quantity > maxTickets) {
            revert TooManyTickets(quantity, maxTickets - ticketsSold);
        }

        if (msg.value < totalCost) {
            revert WrongAmount(msg.value, totalCost);
        }

        ticketsSold += quantity;

        if (msg.value > totalCost) {
            uint256 refund = msg.value - totalCost;
            (bool success, ) = msg.sender.call{value: refund}("");
            require(success, "Refund failed");
        }

        emit TicketPurchased(msg.sender, quantity, totalCost);
    }

    function getRemainingTickets() external view returns (uint256) {
        return maxTickets - ticketsSold;
    }
}
