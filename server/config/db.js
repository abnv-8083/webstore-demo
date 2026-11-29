import dns from 'node:dns';
import mongoose from 'mongoose';

const hasDatabaseInUri = (uri) => {
  try {
    const parsed = new URL(uri);
    return Boolean(parsed.pathname && parsed.pathname !== '/');
  } catch {
    return false;
  }
};

const connectDB = async () => {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    throw new Error('MONGO_URI is missing in environment configuration.');
  }

  const options = hasDatabaseInUri(uri) ? {} : { dbName: 'atelier09_webstore' };

  let conn;
  try {
    conn = await mongoose.connect(uri, options);
  } catch (err) {
    // Windows Node c-ares DNS can refuse SRV lookups on local resolvers; retry via public DNS
    if (uri.startsWith('mongodb+srv://') && /querySrv/i.test(err.message)) {
      dns.setServers(['1.1.1.1', '8.8.8.8']);
      conn = await mongoose.connect(uri, options);
    } else {
      throw err;
    }
  }

  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

export default connectDB;
