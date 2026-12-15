import * as bcrypt from 'bcryptjs';
import { AppDataSource } from './data-source';
import { CommonConstants, DEFAULT_ROLE_NAME, ROLE_MODULE_OPERATIONS } from './common/constants/common.constant';
import { EFieldKind, EUserRole } from './common/utilities/db.utils';
import { FieldValue } from './entities/fieldValue.entity';
import { Role } from './entities/role.entity';
import { RolePermission } from './entities/rolePermission.entity';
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
 * Safe to run again: each part is skipped when it is already done.
 *  1. The default Member role with every permission, and any member without a role is moved onto it.
 *  2. The first admin, only if there are no users. Needs SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (8+ characters), and optionally SEED_ADMIN_NAME.
 *  3. The starting Environment and Module values, only if there are none.
 * Usage: SEED_ADMIN_EMAIL=you@example.com SEED_ADMIN_PASSWORD=... [SEED_ADMIN_NAME="Your Name"] npm run seed
 */
async function seed() {
  await AppDataSource.initialize();
  const roles = AppDataSource.getRepository(Role);
  const users = AppDataSource.getRepository(User);
  const fieldValues = AppDataSource.getRepository(FieldValue);

  let memberRole = await roles.findOneBy({ name: DEFAULT_ROLE_NAME });
  if (memberRole) {
    console.log(`Role "${DEFAULT_ROLE_NAME}" already exists, skipping.`);
  } else {
    memberRole = await AppDataSource.transaction(async manager => {
      const role = await manager.save(manager.create(Role, { name: DEFAULT_ROLE_NAME, description: 'Default role for new users', isSystem: true }));
      const rows = Object.entries(ROLE_MODULE_OPERATIONS).flatMap(([module, operations]) => operations.map(operation => manager.create(RolePermission, { roleId: role.id, module: module as RolePermission['module'], operation })));
      await manager.save(rows);
      return role;
    });
    console.log(`Created role "${DEFAULT_ROLE_NAME}" with all permissions`);
  }

  const moved = await users.createQueryBuilder().update(User).set({ roleId: memberRole.id }).where('roleId IS NULL AND role = :role', { role: EUserRole.MEMBER }).execute();
  if (moved.affected) console.log(`Moved ${moved.affected} member(s) onto "${DEFAULT_ROLE_NAME}"`);

  if (await users.exists()) {
    console.log('Users already exist, skipping admin.');
  } else {
    const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SEED_ADMIN_PASSWORD;
    if (!email || !password || password.length < 8) throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (at least 8 characters) to create the first admin');

    await users.save(users.create({ fullName: process.env.SEED_ADMIN_NAME?.trim() || 'Admin', email, password: await bcrypt.hash(password, CommonConstants.BCRYPT_ROUNDS), role: EUserRole.ADMIN }));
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
