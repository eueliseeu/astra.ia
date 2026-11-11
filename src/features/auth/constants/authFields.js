import { AUTH_STEPS } from './authSteps'
import { PASSWORD_MIN_LENGTH } from './authRules'

const AUTH_FIELDS = {
  email: {
    name: 'email',
    label: 'E-mail',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'Digite seu E-mail',
  },
  password: {
    name: 'password',
    label: 'Senha',
    type: 'password',
    autoComplete: 'current-password',
    placeholder: 'Digite sua senha',
    autoFocus: true,
  },
  newPassword: {
    name: 'password',
    label: 'Senha',
    type: 'password',
    autoComplete: 'new-password',
    placeholder: `Crie uma senha (mín. ${PASSWORD_MIN_LENGTH} caracteres)`,
    minLength: PASSWORD_MIN_LENGTH,
    autoFocus: true,
  },
  confirmPassword: {
    name: 'confirmPassword',
    label: 'Confirmar senha',
    type: 'password',
    autoComplete: 'new-password',
    placeholder: 'Confirme sua senha',
    minLength: PASSWORD_MIN_LENGTH,
  },
}

export const STEP_FIELDS = {
  [AUTH_STEPS.EMAIL]: [AUTH_FIELDS.email],
  [AUTH_STEPS.PASSWORD]: [AUTH_FIELDS.password],
  [AUTH_STEPS.REGISTER]: [AUTH_FIELDS.newPassword, AUTH_FIELDS.confirmPassword],
}

export const STEP_SUBMIT_LABEL = {
  [AUTH_STEPS.EMAIL]: 'Continuar com E-mail',
  [AUTH_STEPS.PASSWORD]: 'Acessar Conta',
  [AUTH_STEPS.REGISTER]: 'Criar Conta',
}
