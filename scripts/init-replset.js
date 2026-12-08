/* Initializes the local mongod as a single-node replica set so transactions work. */
const path = require('path');

const { MongoClient } = require(path.join(__dirname, '..', 'backend', 'node_modules', 'mongodb'));

const URI = 'mongodb://127.0.0.1:27017/?directConnection=true';
const CONFIG = {
  _id: 'rs0',
  members: [{ _id: 0, host: '127.0.0.1:27017' }],
};

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const client = new MongoClient(URI, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  const admin = client.db('admin');

  let initialized = false;
  try {
    await admin.command({ replSetGetStatus: 1 });
    initialized = true;
  } catch (error) {
    const notInitialized =
      error.code === 94 || error.codeName === 'NotYetInitialized' || /not yet initialized/i.test(error.message);
    if (!notInitialized) throw error;
  }

  if (!initialized) {
    console.log('Initiating replica set rs0...');
    await admin.command({ replSetInitiate: CONFIG });
  } else {
    console.log('Replica set already initialized.');
  }

  for (let i = 0; i < 60; i += 1) {
    try {
      const status = await admin.command({ replSetGetStatus: 1 });
      const primary = status.members?.find((member) => member.stateStr === 'PRIMARY');
      if (primary) {
        console.log(`Replica set ready. Primary: ${primary.name}`);
        await client.close();
        return;
      }
    } catch {
      // The set is still electing a primary.
    }
    await sleep(1000);
  }

  await client.close();
  throw new Error('Replica set did not elect a primary within 60 seconds.');
}

main().catch((error) => {
  console.error('Replica set init failed:', error.message);
  process.exit(1);
});
