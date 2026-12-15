import { IModulePermission } from './permission.interface';

export interface IRoleDetails {
  id: number;
  name: string;
  description: string | null;
  isSystem: boolean;
  userCount: number;
  permissions: IModulePermission[];
}
