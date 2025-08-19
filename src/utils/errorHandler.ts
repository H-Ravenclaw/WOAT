import { message, notification } from 'antd';
import { AxiosError } from 'axios';

// 错误类型定义
export interface ApiError {
  code: number;
  message: string;
  details?: any;
}

// 网络错误类型
export enum NetworkErrorType {
  TIMEOUT = 'TIMEOUT',
  NETWORK_ERROR = 'NETWORK_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
  CLIENT_ERROR = 'CLIENT_ERROR',
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  NOT_FOUND = 'NOT_FOUND',
}

// 错误处理配置
interface ErrorHandlerConfig {
  showNotification?: boolean;
  showMessage?: boolean;
  duration?: number;
  placement?: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
}

// 默认错误消息映射
const ERROR_MESSAGES: Record<number, string> = {
  400: '请求参数错误',
  401: '登录已过期，请重新登录',
  403: '没有权限访问该资源',
  404: '请求的资源不存在',
  408: '请求超时，请重试',
  500: '服务器内部错误',
  502: '网关错误',
  503: '服务暂时不可用',
  504: '网关超时',
};

// 网络错误消息映射
const NETWORK_ERROR_MESSAGES: Record<NetworkErrorType, string> = {
  [NetworkErrorType.TIMEOUT]: '请求超时，请检查网络连接',
  [NetworkErrorType.NETWORK_ERROR]: '网络连接失败，请检查网络设置',
  [NetworkErrorType.SERVER_ERROR]: '服务器错误，请稍后重试',
  [NetworkErrorType.CLIENT_ERROR]: '请求错误，请检查输入信息',
  [NetworkErrorType.UNAUTHORIZED]: '登录已过期，请重新登录',
  [NetworkErrorType.FORBIDDEN]: '没有权限执行此操作',
  [NetworkErrorType.NOT_FOUND]: '请求的资源不存在',
};

/**
 * 统一错误处理器
 */
export class ErrorHandler {
  /**
   * 处理 API 错误
   */
  static handleApiError(error: AxiosError, config: ErrorHandlerConfig = {}) {
    const {
      showNotification = true,
      showMessage = false,
      duration = 4.5,
      placement = 'topRight'
    } = config;

    let errorMessage = '未知错误';
    let errorCode = 0;

    if (error.response) {
      // 服务器响应错误
      errorCode = error.response.status;
      const responseData = error.response.data as any;
      
      if (responseData?.message) {
        errorMessage = responseData.message;
      } else {
        errorMessage = ERROR_MESSAGES[errorCode] || `服务器错误 (${errorCode})`;
      }
    } else if (error.request) {
      // 网络错误
      if (error.code === 'ECONNABORTED') {
        errorMessage = NETWORK_ERROR_MESSAGES[NetworkErrorType.TIMEOUT];
      } else {
        errorMessage = NETWORK_ERROR_MESSAGES[NetworkErrorType.NETWORK_ERROR];
      }
    } else {
      errorMessage = error.message || '请求配置错误';
    }

    // 显示错误消息
    if (showMessage) {
      message.error(errorMessage, duration);
    }

    if (showNotification) {
      notification.error({
        message: '操作失败',
        description: errorMessage,
        duration,
        placement,
      });
    }

    return {
      code: errorCode,
      message: errorMessage,
      originalError: error,
    };
  }

  /**
   * 处理业务逻辑错误
   */
  static handleBusinessError(
    error: ApiError,
    config: ErrorHandlerConfig = {}
  ) {
    const {
      showNotification = false,
      showMessage = true,
      duration = 3,
    } = config;

    const errorMessage = error.message || '操作失败';

    if (showMessage) {
      message.error(errorMessage, duration);
    }

    if (showNotification) {
      notification.error({
        message: '业务错误',
        description: errorMessage,
        duration,
      });
    }

    return error;
  }

  /**
   * 显示成功消息
   */
  static showSuccess(
    content: string,
    config: { duration?: number; showNotification?: boolean } = {}
  ) {
    const { duration = 3, showNotification = false } = config;

    message.success(content, duration);

    if (showNotification) {
      notification.success({
        message: '操作成功',
        description: content,
        duration,
      });
    }
  }

  /**
   * 显示警告消息
   */
  static showWarning(
    content: string,
    config: { duration?: number; showNotification?: boolean } = {}
  ) {
    const { duration = 3, showNotification = false } = config;

    message.warning(content, duration);

    if (showNotification) {
      notification.warning({
        message: '警告',
        description: content,
        duration,
      });
    }
  }

  /**
   * 显示信息消息
   */
  static showInfo(
    content: string,
    config: { duration?: number; showNotification?: boolean } = {}
  ) {
    const { duration = 3, showNotification = false } = config;

    message.info(content, duration);

    if (showNotification) {
      notification.info({
        message: '提示',
        description: content,
        duration,
      });
    }
  }

  /**
   * 获取网络错误类型
   */
  static getNetworkErrorType(error: AxiosError): NetworkErrorType {
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        return NetworkErrorType.TIMEOUT;
      }
      return NetworkErrorType.NETWORK_ERROR;
    }

    const status = error.response.status;
    
    if (status === 401) return NetworkErrorType.UNAUTHORIZED;
    if (status === 403) return NetworkErrorType.FORBIDDEN;
    if (status === 404) return NetworkErrorType.NOT_FOUND;
    if (status >= 400 && status < 500) return NetworkErrorType.CLIENT_ERROR;
    if (status >= 500) return NetworkErrorType.SERVER_ERROR;

    return NetworkErrorType.NETWORK_ERROR;
  }
}

export default ErrorHandler;
