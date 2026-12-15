/** Claims inside the login token. `tokenVersion` is compared with the user's current value, so bumping it signs every session out. */
export interface ITokenPayload {
  sub: number;
  tokenVersion: number;
  iat?: number;
}
