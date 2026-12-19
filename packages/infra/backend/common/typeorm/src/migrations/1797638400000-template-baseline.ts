import type { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

const shared = {
  id: 'uuid PRIMARY KEY DEFAULT gen_random_uuid()',
  createdAt: 'timestamp NOT NULL DEFAULT now()',
  updatedAt: 'timestamp NOT NULL DEFAULT now()',
};

const tables: Record<string, Record<string, string>> = {
  Account: {
    ...shared,
    accountCode: 'text NOT NULL UNIQUE',
    email: 'text UNIQUE',
    passwordHash: 'text',
    role: 'text',
  },
  ContactSubmission: {
    ...shared,
    name: 'text NOT NULL',
    email: 'text NOT NULL',
    message: 'text NOT NULL',
    consent: 'boolean NOT NULL DEFAULT false',
    lastPages: 'jsonb',
    locale: 'text',
    source: 'text',
    status: "text NOT NULL DEFAULT 'new'",
    metadata: 'jsonb',
  },
  DynamicPage: {
    ...shared,
    pageCode: 'text NOT NULL UNIQUE',
    slug: 'text NOT NULL UNIQUE',
    status: 'text',
    hero: 'jsonb NOT NULL',
    sections: 'jsonb',
    seo: 'jsonb',
    isActive: 'boolean',
    webPriority: 'integer',
    showOnPublicWeb: 'boolean DEFAULT false',
    metadata: 'jsonb',
  },
};

function quote(name: string) {
  return '"' + name.replace(/"/g, '""') + '"';
}

function compatibleColumn(column: TableColumn | undefined, sql: string) {
  if (!column) return false;
  const type = sql.startsWith('timestamp') ? 'timestamp without time zone' : sql.split(' ')[0];
  const nullable = !/NOT NULL|PRIMARY KEY/.test(sql);
  if (column.type !== type || column.isNullable !== nullable) return false;
  if (sql.includes('PRIMARY KEY'))
    return column.isPrimary && Boolean(column.isGenerated || column.default);
  if (sql.includes('UNIQUE') && !column.isUnique) return false;
  return !sql.includes('DEFAULT') || column.default != null;
}

export class TemplateBaseline1797638400000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    const options = runner.connection.options;
    const schema = ('schema' in options && options.schema) || (await runner.getCurrentSchema());
    if (!schema) throw new Error('No current PostgreSQL schema');
    for (const [name, columns] of Object.entries(tables)) {
      const definitions = Object.entries(columns).map(([field, sql]) => quote(field) + ' ' + sql);
      const tableName = quote(schema) + '.' + quote(name);
      await runner.query(`CREATE TABLE IF NOT EXISTS ${tableName} (${definitions.join(', ')})`);

      // Adopt existing TypeORM installations only if the expected columns and constraints exist.
      const table = await runner.getTable(schema + '.' + name);
      for (const [field, sql] of Object.entries(columns)) {
        if (!compatibleColumn(table?.findColumnByName(field), sql)) {
          throw new Error(
            `Incompatible existing column ${name}.${field}. Review the schema before baselining.`,
          );
        }
      }
    }
  }

  async down(): Promise<never> {
    throw new Error(
      'The baseline can adopt existing data. Restore a reviewed backup to roll it back.',
    );
  }
}
