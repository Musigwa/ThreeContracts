import { expect } from "chai";
import { network } from "hardhat";
import type { SavingsGroup } from "@/types/ethers-contracts";
import type { Signer } from "ethers";

const { ethers } = await network.create();

describe("SavingsGroup", function () {
  let sg: SavingsGroup;
  let owner: Signer;
  let member1: Signer;
  let member2: Signer;

  beforeEach(async () => {
    [owner, member1, member2] = await ethers.getSigners();
    sg = await ethers.deployContract("SavingsGroup");
  });

  it("should add members as owner", async () => {
    await sg.addMember(await member1.getAddress());
    expect(await sg.members(await member1.getAddress())).to.be.true;
  });

  it("should reject non-owner adding members", async () => {
    await expect(sg.connect(member1).addMember(await member2.getAddress()))
      .to.be.revertedWithCustomError(sg, "UnauthorizedCaller");
  });

  it("should reject non-member deposit", async () => {
    await expect(
      sg.connect(member1).deposit({ value: ethers.parseEther("1") })
    ).to.be.revertedWithCustomError(sg, "NotAMember");
  });

  it("should allow member deposit and track balance", async () => {
    await sg.addMember(await member1.getAddress());
    const depositAmount = ethers.parseEther("2");
    await sg.connect(member1).deposit({ value: depositAmount });
    expect(await sg.balanceOf(await member1.getAddress())).to.equal(depositAmount);
  });

  it("should emit Deposit event on deposit", async () => {
    await sg.addMember(await member1.getAddress());
    const depositAmount = ethers.parseEther("1");
    await expect(sg.connect(member1).deposit({ value: depositAmount }))
      .to.emit(sg, "Deposit")
      .withArgs(await member1.getAddress(), depositAmount);
  });

  it("should fail when member deposits zero", async () => {
    await sg.addMember(await member1.getAddress());
    await expect(sg.connect(member1).deposit({ value: 0 }))
      .to.be.revertedWith("Must deposit a positive amount");
  });
});
