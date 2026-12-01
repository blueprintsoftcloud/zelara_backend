import path from "path";
import fs from "fs";
import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";

let replSet: MongoMemoryReplSet | null = null;
let currentDbPath: string | null = null;

export const startTestDb = async (): Promise<void> => {
  if (mongoose.connection.readyState === 1) return;

  const baseTmp = path.resolve(__dirname, "../../tmp");
  if (!fs.existsSync(baseTmp)) {
    fs.mkdirSync(baseTmp, { recursive: true });
  }

  currentDbPath = path.resolve(baseTmp, `mongo-db-${process.pid}-${Date.now()}`);
  fs.mkdirSync(currentDbPath, { recursive: true });

  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: "wiredTiger" },
    instanceOpts: [{ dbPath: currentDbPath }],
  });
  const uri = replSet.getUri("storra_pr1_test");
  await mongoose.connect(uri);
};

export const clearTestDb = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 1) return;
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((c) => c.deleteMany({})));
};

export const stopTestDb = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (replSet) {
    await replSet.stop();
    replSet = null;
  }
  if (currentDbPath && fs.existsSync(currentDbPath)) {
    try {
      fs.rmSync(currentDbPath, { recursive: true, force: true });
    } catch {}
    currentDbPath = null;
  }
};

