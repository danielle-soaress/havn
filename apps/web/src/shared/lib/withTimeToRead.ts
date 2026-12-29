export async function withTimeToRead<Result>(
  request: Promise<Result>,
  readingMs: number,
  failed: (result: Result) => boolean = () => false,
): Promise<Result> {
  const readingTime = new Promise((resolve) => setTimeout(resolve, readingMs))
  const result = await request
  if (!failed(result)) await readingTime
  return result
}
