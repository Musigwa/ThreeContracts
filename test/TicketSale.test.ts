import { expect } from "chai";
import { network } from "hardhat";
import type { TicketSale } from "@/types/ethers-contracts";
import type { Signer } from "ethers";

const { ethers } = await network.create();

describe("TicketSale", function () {
    let ts: TicketSale;
    let buyer1: Signer;
    let buyer2: Signer;

    const ticketPrice = ethers.parseEther("0.1");
    const maxTickets = 100;

    beforeEach(async () => {
        [buyer1, buyer2] = await ethers.getSigners();
        ts = await ethers.deployContract("TicketSale", [ticketPrice, maxTickets]);
    });

    it("should sell tickets correctly", async () => {
        const qty = 10;
        const cost = ticketPrice * BigInt(qty);
        await ts.connect(buyer1).buy(qty, { value: cost });
        expect(await ts.ticketsSold()).to.equal(qty);
    });

    it("should emit TicketPurchased event", async () => {
        const qty = 5;
        const cost = ticketPrice * BigInt(qty);
        await expect(ts.connect(buyer1).buy(qty, { value: cost }))
            .to.emit(ts, "TicketPurchased")
            .withArgs(await buyer1.getAddress(), qty, cost);
    });

    it("should revert TooManyTickets when exceeding max", async () => {
        const cost = ticketPrice * BigInt(maxTickets);
        await ts.connect(buyer1).buy(maxTickets, { value: cost });
        await expect(
            ts.connect(buyer2).buy(1, { value: ticketPrice })
        ).to.be.revertedWithCustomError(ts, "TooManyTickets");
    });

    it("should revert WrongAmount when sending too little", async () => {
        const qty = 5;
        const cost = ticketPrice * BigInt(qty);
        await expect(
            ts.connect(buyer1).buy(qty, { value: cost - ethers.parseEther("0.01") })
        ).to.be.revertedWithCustomError(ts, "WrongAmount");
    });

    it("should refund overpayment", async () => {
        const qty = 2;
        const cost = ticketPrice * BigInt(qty);
        const overpaid = ethers.parseEther("0.5");
        const balanceBefore = await ethers.provider.getBalance(await buyer1.getAddress());

        await ts.connect(buyer1).buy(qty, { value: overpaid });

        const balanceAfter = await ethers.provider.getBalance(await buyer1.getAddress());
        const spent = balanceBefore - balanceAfter;

        // Allow 0.001 ETH tolerance for gas
        const tolerance = ethers.parseEther("0.001");
        expect(spent).to.be.closeTo(cost, tolerance);
    });
});
