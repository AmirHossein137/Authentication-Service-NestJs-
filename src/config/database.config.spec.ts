import { ConfigService } from '@nestjs/config';
import { databaseConfig } from './database.config';

describe('databaseConfig', () => {
  it('maps database settings from ConfigService', () => {
    const values: Record<string, string> = {
      DB_HOST: 'localhost',
      DB_PORT: '5432',
      DB_USERNAME: 'postgres',
      DB_PASSWORD: 'secret',
      DB_NAME: 'authentication',
    };

    const configService = {
      getOrThrow: (key: string) => values[key],
    } as ConfigService;

    const options = databaseConfig(configService);

    expect(options).toMatchObject({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'secret',
      database: 'authentication',
      synchronize: true,
    });
  });
});
