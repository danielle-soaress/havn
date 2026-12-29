export async function withTimeToRead<Result>(request: Promise<Result>, readingMs: number): Promise<Result> {
  const [result] = await Promise.all([request, new Promise((resolve) => setTimeout(resolve, readingMs))])
  return result
}
