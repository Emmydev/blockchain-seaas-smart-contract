require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// --- env ---
const VOLTA_RPC_URL = process.env.VOLTA_RPC_URL || "https://volta-rpc.energyweb.org";
const PRIVATE_KEY = process.env.PRIVATE_KEY; // wallet key with VT tokens
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS; // SensorIntegrityStore deployed address

if (!PRIVATE_KEY || !CONTRACT_ADDRESS) {
  console.error("Set PRIVATE_KEY and CONTRACT_ADDRESS in .env");
  process.exit(1);
}

// --- ethers setup ---
const provider = new ethers.JsonRpcProvider(VOLTA_RPC_URL);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

// load ABI (SensorIntegrityStore.json from Hardhat artifacts)
const abi = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, "../artifacts/contracts/SensorStore.sol/SensorStore.json"),
    "utf8"
  )
).abi;

const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, wallet);

// health check
app.get("/health", (_, res) => res.json("API is running"));

// --- Save sensor hash ---
app.post("/blockchain/save-sensor", async (req, res) => {
  try {
    const { sensorId, hash } = req.body;
    if (!sensorId || !hash) {
      return res.status(400).json({ error: "sensorId and hash required" });
    }

    // Send tx
    const tx = await contract.saveHash(sensorId, hash);
    const receipt = await tx.wait();

    res.json({
      sensorId,
      hash,
      txHash: receipt.hash,
      blockNumber: receipt.blockNumber,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.shortMessage || err.message });
  }
});

// --- Get single sensor hash ---
app.get("/blockchain/sensor/:id", async (req, res) => {
  try {
    const sensorId = req.params.id;
    const hash = await contract.getHash(sensorId);
    res.json({ sensorId, hash });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.shortMessage || err.message });
  }
});

// --- Get all sensor records ---
app.get("/blockchain/all-records", async (req, res) => {
  try {
    const [ids, hashes] = await contract.getAllRecords();

    const records = ids.map((id, i) => ({
      sensorId: id,
      hash: hashes[i],
    }));

    res.json(records);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.shortMessage || err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API listening on port ${port}`));
