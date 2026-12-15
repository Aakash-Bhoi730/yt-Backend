import { SetMetadata } from '@nestjs/common';
import { EUserRole } from '../utilities/db.utils';

export const ROLES_KEY = 'roles';

/** Restricts a route to the given roles. Routes without it are open to every signed-in user. */
export const Roles = (...roles: EUserRole[]) => SetMetadata(ROLES_KEY, roles);
