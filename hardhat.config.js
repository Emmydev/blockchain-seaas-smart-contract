require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const { VOLTA_RPC_URL, PRIVATE_KEY } = process.env;

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.24",
  networks: {
    hardhat: {},
    volta: {
      url: VOLTA_RPC_URL || "https://volta-rpc.energyweb.org",
      chainId: 73799,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    }
  }
};
