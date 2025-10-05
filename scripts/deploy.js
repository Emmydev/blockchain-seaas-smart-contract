const hre = require("hardhat");

async function main() {
  const SensorStore = await hre.ethers.getContractFactory("SensorStore");
  const contract = await SensorStore.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log("SensorStore deployed to:", address);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
