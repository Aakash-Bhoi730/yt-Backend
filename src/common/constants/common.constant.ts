import { RequestMethod } from '@nestjs/common';
import { ERoleModules, ERoleOperations } from '../utilities/db.utils';

/** Which operations make sense for each module. Role permissions are validated against this and the role screen is drawn from it. */
export const ROLE_MODULE_OPERATIONS: Record<ERoleModules, ERoleOperations[]> = {
  [ERoleModules.PROJECTS]: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
  [ERoleModules.ISSUES]: [ERoleOperations.ENABLE, ERoleOperations.ADD, ERoleOperations.EDIT, ERoleOperations.DELETE],
  [ERoleModules.COMMENTS]: [ERoleOperations.ENABLE, ERoleOperations.ADD],
  [ERoleModules.FIELD_VALUES]: [ERoleOperations.ENABLE, ERoleOperations.ADD],
};

/** The role every new user gets unless an admin picks another. It starts with every permission and cannot be deleted or renamed. */
export const DEFAULT_ROLE_NAME = 'Member';

/** Routes that work without a token. Everything else goes through VerifyTokenMiddleware. */
export const PUBLIC_ROUTES: { path: string; method: RequestMethod }[] = [
  { path: 'health', method: RequestMethod.GET },
  { path: 'auth/login', method: RequestMethod.POST },
  { path: 'auth/forgot-password', method: RequestMethod.POST },
  { path: 'auth/reset-password', method: RequestMethod.POST },
];

export class CommonConstants {
  static readonly BCRYPT_ROUNDS = 10;
  static readonly MailSubject = { PASSWORD_RESET: 'Reset your TrackFlow password' };
}
