import {BACKEND_HOST_LOCAL, BACKEND_HOST_PROD} from '@/constants';
import type {RequestConfig, RequestOptions} from '@@/plugin-request/request';

const isDev = process.env.NODE_ENV === 'development';

/**
 * @name 错误处理
 * pro 自带的错误处理， 可以在这里做自己的改动
 * @doc https://umijs.org/docs/max/request#配置
 */
export const requestConfig: RequestConfig = {
  baseURL: isDev ? BACKEND_HOST_LOCAL : BACKEND_HOST_PROD,
  withCredentials: true,

  // 请求拦截器
  requestInterceptors: [
    (config: RequestOptions) => {
      // 获取accessToken
      const accessToken = localStorage.getItem('access_token');

      if (accessToken) {
        // 添加Authorization头
        config.headers = {
          ...config.headers,
          Authorization: `${accessToken}`,
        };
      }
      return config;
    },
  ],
};
