import { useState } from 'react'
import { AUTH_STEPS } from '../constants/authSteps'
import { STEP_FIELDS, STEP_SUBMIT_LABEL } from '../constants/authFields'
import { checkEmailExists, login, register } from '../services/authService'

const INITIAL_VALUES = { email: '', password: '', confirmPassword: '' }
const GENERIC_ERROR = 'Ocorreu um erro. Tente novamente.'
const PASSWORD_MISMATCH_ERROR = 'As senhas não coincidem'

export function useAuthForm({ onSuccess }) {
  const [step, setStep] = useState(AUTH_STEPS.EMAIL)
  const [values, setValues] = useState(INITIAL_VALUES)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const fields = STEP_FIELDS[step]

  const setValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }))
  }

  const resetToEmail = () => {
    setStep(AUTH_STEPS.EMAIL)
    setValues((current) => ({ ...current, password: '', confirmPassword: '' }))
    setError(null)
  }

  const stepActions = {
    [AUTH_STEPS.EMAIL]: async () => {
      const exists = await checkEmailExists(values.email)
      setStep(exists ? AUTH_STEPS.PASSWORD : AUTH_STEPS.REGISTER)
    },
    [AUTH_STEPS.PASSWORD]: async () => {
      await login(values.email, values.password)
      onSuccess()
    },
    [AUTH_STEPS.REGISTER]: async () => {
      if (values.password !== values.confirmPassword) {
        throw new Error(PASSWORD_MISMATCH_ERROR)
      }
      await register(values.email, values.password)
      onSuccess()
    },
  }

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await stepActions[step]()
    } catch (err) {
      setError(err.message || GENERIC_ERROR)
    } finally {
      setIsLoading(false)
    }
  }

  return {
    fields,
    values,
    setValue,
    isLoading,
    error,
    submitLabel: STEP_SUBMIT_LABEL[step],
    isEmailStep: step === AUTH_STEPS.EMAIL,
    submit,
    resetToEmail,
  }
}
