const MOCK_DELAY_MS = 400

export function mockRequest(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS))
}
