import { ERoleModules, ERoleOperations } from '../common/utilities/db.utils';

export interface IRequiredPermission {
  module: ERoleModules;
  operation: ERoleOperations;
}

/** One module and the operations a user may do in it */
export interface IModulePermission {
  module: ERoleModules;
  operations: ERoleOperations[];
}

/** What GET /permission/me returns; the frontend builds its guards and hidden buttons from it. */
export interface IPermissionStore {
  isAdmin: boolean;
  permissions: IModulePermission[];
}
