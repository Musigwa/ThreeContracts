// SPDX-License-Identifier: MIT
pragma solidity ^0.8.39;

contract SavingsGroup {
    address public owner;

    mapping(address => bool) public members;
    mapping(address => uint256) public balanceOf;

    event MemberAdded(address indexed member);
    event Deposit(address indexed member, uint256 amount);

    error UnauthorizedCaller();
    error NotAMember();

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert UnauthorizedCaller();
        _;
    }

    function addMember(address member) external onlyOwner {
        members[member] = true;
        emit MemberAdded(member);
    }

    function deposit() external payable {
        if (!members[msg.sender]) revert NotAMember();
        if (msg.value == 0) revert("Must deposit a positive amount");

        balanceOf[msg.sender] += msg.value;
        emit Deposit(msg.sender, msg.value);
    }
}
