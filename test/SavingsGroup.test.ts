import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.create();

describe("SavingsGroup", function () {
  let sg: any;
  let owner: any;
  let member1: any;
  let member2: any;

  beforeEach(async () => {
    [owner, member1, member2] = await ethers.getSigners();
    sg = await ethers.deployContract("SavingsGroup");
  });

  it("should add members as owner", async () => {
    await sg.addMember(member1.address);
    expect(await sg.members(member1.address)).to.be.true;
  });

  it("should reject non-owner adding members", async () => {
    await expect(sg.connect(member1).addMember(member2.address))
      .to.be.revertedWithCustomError(sg, "UnauthorizedCaller");
  });

  it("should reject non-member deposit", async () => {
    await expect(
        sg.connect(member1).deposit({ value: ethers.parseEther("1") })
    ).to.be.revertedWithCustomError(sg, "NotAMember");
  });

  it("should allow member deposit and track balance", async () => {
    await sg.addMember(member1.address);
    const depositAmount = ethers.parseEther("2");
    await sg.connect(member1).deposit({ value: depositAmount });
    expect(await sg.balanceOf(member1.address)).to.equal(depositAmount);
  });

  it("should emit Deposit event on deposit", async () => {
    await sg.addMember(member1.address);
    const depositAmount = ethers.parseEther("1");
    await expect(sg.connect(member1).deposit({ value: depositAmount }))
      .to.emit(sg, "Deposit")
      .withArgs(member1.address, depositAmount);
  });

  it("should fail when member deposits zero", async () => {
    await sg.addMember(member1.address);
    await expect(sg.connect(member1).deposit({ value: 0 }))
      .to.be.revertedWith("Must deposit a positive amount");
  });
});
