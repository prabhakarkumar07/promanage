import toast from 'react-hot-toast'

/**
 * Global API error handler.
 * Called by axios interceptor on every failed response.
 */
export function handleApiError(error) {
  const status  = error?.response?.status
  const message = error?.response?.data?.message || error?.message || 'Something went wrong'
  const fieldErrors = error?.response?.data?.fieldErrors

  if (status === 401) return  // handled by axios interceptor (token refresh)

  if (status === 403) {
    toast.error('Access denied')
    return
  }

  if (status === 429) {
    toast.error('Too many requests. Please slow down.')
    return
  }

  if (status === 422 && fieldErrors?.length) {
    fieldErrors.forEach(fe => toast.error(`${fe.field}: ${fe.message}`))
    return
  }

  if (status >= 500) {
    toast.error('Server error. Please try again.')
    return
  }

  toast.error(message)
}

/**
 * Extract validation errors from API response into a flat object.
 * { fieldName: 'error message' }
 */
export function extractFieldErrors(error) {
  const fieldErrors = error?.response?.data?.fieldErrors
  if (!fieldErrors) return {}
  return fieldErrors.reduce((acc, fe) => {
    acc[fe.field] = fe.message
    return acc
  }, {})
}
