import { useCallback, useEffect, useState, type DependencyList } from 'react'
import { isAbortError, toUserErrorMessage } from '../lib/errors'

type AsyncLoader<T> = (signal: AbortSignal) => Promise<T>

export function useAsyncData<T>(loader: AsyncLoader<T>, dependencies: DependencyList = []) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [requestVersion, setRequestVersion] = useState(0)

  const retry = useCallback(() => setRequestVersion((version) => version + 1), [])

  useEffect(() => {
    const controller = new AbortController()
    let isCurrent = true

    const load = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const result = await loader(controller.signal)
        if (isCurrent) setData(result)
      } catch (err) {
        if (isAbortError(err) || controller.signal.aborted) return
        if (isCurrent) {
          setError(
            toUserErrorMessage(
              err,
              'Unable to load this information. Please check your connection and try again.',
            ),
          )
        }
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    void load()
    return () => {
      isCurrent = false
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loader, requestVersion, ...dependencies])

  return { data, error, isLoading, retry }
}
