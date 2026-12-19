import { text } from 'node:stream/consumers';
import { ACCOUNT_CODE_RULES, AccountEntity } from '@piar/domain-models';
import { isEmail } from 'class-validator';
import { DataSource } from 'typeorm';
import { AccountOrmEntity } from './orm.entity';
import { AccountRepository } from './repository';

async function bootstrapAdmin() {
  const { DATABASE_URL, ADMIN_EMAIL, ADMIN_ACCOUNT_CODE } = process.env;
  if (!DATABASE_URL || !ADMIN_EMAIL || ADMIN_EMAIL.length > 254 || !isEmail(ADMIN_EMAIL)) {
    throw new Error('Missing database URL or invalid administrator email.');
  }
  if (
    !ADMIN_ACCOUNT_CODE ||
    !ACCOUNT_CODE_RULES.pattern.test(ADMIN_ACCOUNT_CODE) ||
    ADMIN_ACCOUNT_CODE.length > ACCOUNT_CODE_RULES.maxLength
  ) {
    throw new Error('Invalid administrator code.');
  }
  if (process.stdin.isTTY) throw new Error('Pipe a password through standard input.');
  const password = (await text(process.stdin)).replace(/\r?\n$/, '');
  if (password.length < 12 || Buffer.byteLength(password) > 72 || /[\r\n]/.test(password)) {
    throw new Error('Expected one password of 12 characters to 72 bytes.');
  }
  const account = new AccountEntity({
    id: '',
    accountCode: ADMIN_ACCOUNT_CODE,
    email: ADMIN_EMAIL,
  });
  const dataSource = new DataSource({
    type: 'postgres',
    url: DATABASE_URL,
    entities: [AccountOrmEntity],
    synchronize: false,
    installExtensions: false,
    migrationsRun: false,
    logging: false,
  });
  await dataSource.initialize();
  try {
    await new AccountRepository(dataSource.getRepository(AccountOrmEntity)).bootstrapAdmin(
      account,
      password,
    );
  } finally {
    await dataSource.destroy();
  }
}

bootstrapAdmin().then(
  () => process.stdout.write('Administrator created.\n'),
  () => {
    console.error(
      'Administrator setup failed. Check credentials, database schema and existing accounts.',
    );
    process.exitCode = 1;
  },
);
