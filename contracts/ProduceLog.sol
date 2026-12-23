// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract ProduceLog {
    address public owner;

    struct Delivery {
        address farmer;
        uint256 kg;
        string grade;
        uint256 timestamp;
    }

    Delivery[] public deliveries;
    mapping(address => bool) public approvedCollectors;

    event DeliveryLogged(
        address indexed farmer,
        uint256 kg,
        string grade,
        uint256 indexed timestamp
    );

    error NotApproved();

    constructor() {
        owner = msg.sender;
    }

    modifier onlyApproved() {
        if (!approvedCollectors[msg.sender]) revert NotApproved();
        _;
    }

    function approveCollector(address collector) external {
        require(msg.sender == owner, "Only owner can approve");
        approvedCollectors[collector] = true;
    }

    function logDelivery(
        address farmer,
        uint256 kg,
        string calldata grade
    ) external onlyApproved {
        deliveries.push(
            Delivery({
                farmer: farmer,
                kg: kg,
                grade: grade,
                timestamp: block.timestamp
            })
        );
        emit DeliveryLogged(farmer, kg, grade, block.timestamp);
    }

    function getDeliveryCount() external view returns (uint256) {
        return deliveries.length;
    }
}
