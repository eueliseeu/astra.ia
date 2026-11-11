import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/config/routes'
import Button from '@/shared/components/ui/Button'
import TextField from '@/shared/components/ui/TextField'
import { useAuthForm } from '../hooks/useAuthForm'
import EmailSummary from './EmailSummary'

export default function AuthForm() {
  const navigate = useNavigate()
  const {
    fields,
    values,
    setValue,
    isLoading,
    error,
    submitLabel,
    isEmailStep,
    submit,
    resetToEmail,
  } = useAuthForm({ onSuccess: () => navigate(ROUTES.DASHBOARD) })

  return (
    <form onSubmit={submit} className="flex w-full max-w-70 flex-col gap-5">
      {!isEmailStep && (
        <EmailSummary
          email={values.email}
          disabled={isLoading}
          onChange={resetToEmail}
        />
      )}

      {fields.map(({ name, ...field }) => (
        <TextField
          key={name}
          id={name}
          name={name}
          value={values[name]}
          onChange={(event) => setValue(name, event.target.value)}
          disabled={isLoading}
          required
          {...field}
        />
      ))}

      {error && (
        <p className="text-xs text-red-400" role="alert">
          {error}
        </p>
      )}

      <Button type="submit" isLoading={isLoading}>
        {submitLabel}
      </Button>
    </form>
  )
}
