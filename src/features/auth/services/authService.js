import {
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth } from '@/config/firebase'
import { PASSWORD_MIN_LENGTH } from '../constants/authRules'
import { isValidEmail, normalizeEmail } from '../utils/email'

const ERROR_MAP = {
  'auth/email-already-in-use': 'E-mail já cadastrado',
  'auth/invalid-email': 'E-mail inválido',
  'auth/user-not-found': 'Conta não encontrada',
  'auth/wrong-password': 'Senha incorreta',
  'auth/invalid-credential': 'E-mail ou senha inválidos',
  'auth/weak-password': `Senha deve ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres`,
  'auth/too-many-requests': 'Muitas tentativas. Tente novamente em instantes',
  'auth/network-request-failed': 'Falha de conexão. Verifique sua internet',
  'auth/user-disabled': 'Esta conta foi desativada',
  'auth/operation-not-allowed':
    'Login por e-mail/senha não está habilitado no Firebase',
}

function mapFirebaseError(error) {
  const code = error?.code
  if (code && ERROR_MAP[code]) {
    return new Error(ERROR_MAP[code])
  }
  return new Error(error?.message || 'Ocorreu um erro. Tente novamente.')
}

function assertValidEmail(email) {
  if (!isValidEmail(email)) {
    throw new Error('E-mail inválido')
  }
}

function assertValidPassword(password) {
  if (!password || password.length < PASSWORD_MIN_LENGTH) {
    throw new Error(`Senha deve ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres`)
  }
}

function toSession(user) {
  return {
    uid: user.uid,
    email: user.email,
    name: user.displayName || user.email?.split('@')[0] || 'Usuário',
  }
}

export async function checkEmailExists(email) {
  const normalized = normalizeEmail(email)
  assertValidEmail(normalized)

  try {
    const methods = await fetchSignInMethodsForEmail(auth, normalized)
    return methods.length > 0
  } catch (error) {
    if (
      error?.code === 'auth/invalid-email' ||
      error?.message?.includes('INVALID_EMAIL')
    ) {
      throw new Error('E-mail inválido')
    }
    throw new Error(
      'Não foi possível verificar o e-mail. No Firebase Console, desative "Email enumeration protection" (Authentication → Settings).',
    )
  }
}

export async function login(email, password) {
  const normalized = normalizeEmail(email)
  assertValidEmail(normalized)
  assertValidPassword(password)

  try {
    const credential = await signInWithEmailAndPassword(auth, normalized, password)
    return toSession(credential.user)
  } catch (error) {
    throw mapFirebaseError(error)
  }
}

export async function register(email, password) {
  const normalized = normalizeEmail(email)
  assertValidEmail(normalized)
  assertValidPassword(password)

  try {
    const credential = await createUserWithEmailAndPassword(auth, normalized, password)
    return toSession(credential.user)
  } catch (error) {
    throw mapFirebaseError(error)
  }
}

export async function logout() {
  try {
    await signOut(auth)
  } catch (error) {
    throw mapFirebaseError(error)
  }
}
