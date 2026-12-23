import { expect } from "chai";
import { network } from "hardhat";
import type { ProduceLog } from "@/types/ethers-contracts";
import type { Signer } from "ethers";

const { ethers } = await network.create();

describe("ProduceLog", function () {
  let pl: ProduceLog;
  let owner: Signer;
  let collector: Signer;
  let farmer: Signer;

  beforeEach(async () => {
    [owner, collector, farmer] = await ethers.getSigners();
    pl = await ethers.deployContract("ProduceLog");
  });

  it("should approve a collector", async () => {
    await pl.approveCollector(await collector.getAddress());
    expect(await pl.approvedCollectors(await collector.getAddress())).to.be.true;
  });

  it("should reject non-approved collector", async () => {
    await expect(
      pl.connect(farmer).logDelivery(await farmer.getAddress(), 100, "A")
    ).to.be.revertedWithCustomError(pl, "NotApproved");
  });

  it("should log delivery successfully", async () => {
    await pl.approveCollector(await collector.getAddress());
    const tx = await pl.connect(collector).logDelivery(await farmer.getAddress(), 100, "Grade A");
    const receipt = await tx.wait();

    const event = receipt?.logs.find((log: any) => {
      try {
        const parsed = pl.interface.parseLog({
          topics: log.topics.map((t: string) => t),
          data: log.data,
        });
        return parsed?.name === "DeliveryLogged";
      } catch {
        return false;
      }
    });
    expect(event).to.not.be.undefined;
  });

  it("should track delivery count", async () => {
    await pl.approveCollector(await collector.getAddress());
    await pl.connect(collector).logDelivery(await farmer.getAddress(), 100, "A");
    await pl.connect(collector).logDelivery(await farmer.getAddress(), 200, "B");
    expect(await pl.getDeliveryCount()).to.equal(2);
  });

  it("should store delivery struct data", async () => {
    await pl.approveCollector(await collector.getAddress());
    await pl.connect(collector).logDelivery(await farmer.getAddress(), 150, "Grade A");
    const delivery = await pl.deliveries(0);
    expect(delivery.farmer).to.equal(await farmer.getAddress());
    expect(delivery.kg).to.equal(150);
    expect(delivery.grade).to.equal("Grade A");
  });

  it("should reject non-owner approving a collector", async () => {
    await expect(
      pl.connect(collector).approveCollector(await farmer.getAddress())
    ).to.be.revertedWith("Only owner can approve");
  });
});
