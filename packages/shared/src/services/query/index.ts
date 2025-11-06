/**
 * TanStack Query 服务导出
 */

export { QueryProvider } from './QueryProvider'
export type { QueryProviderProps } from './QueryProvider'

export { 
  createQueryClient, 
  queryClient, 
  queryKeys, 
  invalidateQueries 
} from './config'

// 导出 TanStack Query 核心功能（便于使用）
export {
  useQuery,
  useMutation,
  useQueryClient,
  useIsFetching,
  useIsMutating,
} from '@tanstack/react-query'

export type {
  UseQueryOptions,
  QueryKey,
} from '@tanstack/react-query'

// UseMutationOptions 从 hooks 导出以避免冲突
export type { UseMutationOptions } from '../../hooks/useCrudQuery'

