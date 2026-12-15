/** Shape of every successful API response, built by TransformInterceptor from what a controller returns. */
export interface IResponse<T> {
  data: T;
  message?: string;
}

export interface IResponseObj<T> extends IResponse<T> {
  statusCode: number;
}
