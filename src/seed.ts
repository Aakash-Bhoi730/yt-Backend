import * as bcrypt from 'bcryptjs';
import { AppDataSource } from './data-source';
import { EFieldKind, EUserRole } from './common/utilities/db.utils';
import { FieldValue } from './entities/fieldValue.entity';
import { User } from './entities/user.entity';

/** Starting values of the Environment and Module custom fields, in dropdown order. */
const ENVIRONMENTS = [
  { label: 'LIVE', color: '#e5372b', badge: 'L' },
  { label: 'QA', color: '#1b8a3a', badge: 'Q' },
  { label: 'B2B', hint: 'Bugs and Requirement' },
];

/** Top-level Tally modules (sidebar groups) plus Other and Tally Connector. */
const MODULES = [
  'Other',
  'Dashboard',
  'Manage',
  'Quotation',
  'Invoice',
  'Sales',
  'Sales E-Commerce',
  'Credit Note',
  'Credit Note E-Commerce',
  'Purchase/Expense',
  'Debit Note',
  'Petty Cash',
  'Bond Purchase',
  'Bond Sales',
  'Reconciliation',
  'Bank',
  'Role Management',
  'My Documents',
  'Master Data',
  'Expense Approval',
  'Master Mapping',
  'Vendor Approval',
  'Party Payment',
  'Recurring Transaction',
  'Internal Controls',
  'Audit Decryption',
  'Tally Connector',
];

/**
 * Creates the first admin so someone can log in and add the other users.
 * Usage: SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD=... [SEED_ADMIN_NAME="Your Name"] npm run seed
 * Also adds the starting Environment and Module values when there are none.
 * Each part is skipped if its table already has rows.
 */
async function seed() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (at least 8 characters)');

  await AppDataSource.initialize();
  const users = AppDataSource.getRepository(User);
  const fieldValues = AppDataSource.getRepository(FieldValue);

  if (await users.exists()) {
    console.log('Users already exist, skipping admin.');
  } else {
    await users.save(users.create({ fullName: process.env.SEED_ADMIN_NAME?.trim() || 'Admin', email, password: await bcrypt.hash(password, 10), role: EUserRole.ADMIN }));
    console.log(`Created admin ${email}`);
  }

  if (await fieldValues.exists()) {
    console.log('Field values already exist, skipping.');
  } else {
    // Saved one by one so ids, and therefore dropdown order, follow the lists above.
    for (const env of ENVIRONMENTS) await fieldValues.save(fieldValues.create({ kind: EFieldKind.ENVIRONMENT, ...env }));
    for (const label of MODULES) await fieldValues.save(fieldValues.create({ kind: EFieldKind.MODULE, label }));
    console.log(`Created ${ENVIRONMENTS.length} environments and ${MODULES.length} modules`);
  }

  await AppDataSource.destroy();
}

seed().catch(error => {
  console.error(error.message);
  process.exit(1);
});
