import { ConfigService } from '@nestjs/config';
import { MongooseModuleAsyncOptions } from '@nestjs/mongoose';

export const databaseConfig: MongooseModuleAsyncOptions = {
  inject: [ConfigService],
  useFactory: async (config: ConfigService) => ({
    uri: config.get<string>('MONGO_URI'),
    // dbName: config.get<string>('DB_NAME'),
    autoIndex: config.get<string>('NODE_ENV') !== 'production',
    serverSelectionTimeoutMS: 5000,
  }),
};
