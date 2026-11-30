/** 받침에 따라 조사 선택: josa('치즈', '을', '를') → '치즈를', josa('콩', '을', '를') → '콩을' */
export function josa(word: string, withBatchim: string, withoutBatchim: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00
  const hasBatchim = code >= 0 && code <= 11171 && code % 28 !== 0
  return word + (hasBatchim ? withBatchim : withoutBatchim)
}
