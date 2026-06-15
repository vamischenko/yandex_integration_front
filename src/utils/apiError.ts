import axios from 'axios'

interface ApiErrorBody {
  message?: string
  errors?: Record<string, string[]>
}

export function getApiErrorMessage(
  error: unknown,
  fallback: string,
  field?: string,
): string {
  if (!axios.isAxiosError<ApiErrorBody>(error)) {
    return fallback
  }

  const data = error.response?.data

  if (field) {
    const fieldMessage = data?.errors?.[field]?.[0]
    if (fieldMessage) return fieldMessage
  }

  if (data?.message) return data.message

  return fallback
}
