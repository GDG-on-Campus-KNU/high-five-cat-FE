import { useCallback, useEffect, useState, type DependencyList } from 'react'

/** API 한 번 불러오기 (deps가 바뀌면 다시). 빠르게 바뀔 때 늦게 온 이전 응답은 버린다 */
export function useLoad<T>(fn: () => Promise<T>, deps: DependencyList) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState(false)
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let alive = true
    setError(false)
    fn()
      .then((d) => alive && setData(d))
      .catch(() => alive && setError(true))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  return { data, error, setData, reload }
}
