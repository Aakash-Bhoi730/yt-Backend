import { EUserRole } from '../utilities/db.utils';

/** What VerifyTokenMiddleware puts on every authenticated request (req.userDetails). */
export interface IUserDetails {
  userId: number;
  userDisplayName: string;
  userType: EUserRole;
  roleId: number | null;
  userIpAddress?: string;
}
