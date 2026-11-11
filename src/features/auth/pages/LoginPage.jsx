import Logo from '@/shared/components/Logo'
import AuthForm from '../components/AuthForm'
import AuthHeading from '../components/AuthHeading'
import AuthIllustration from '../components/AuthIllustration'

export default function LoginPage() {
  return (
<div className="auth-page relative min-h-dvh bg-astro-bg">
        <header className="absolute left-0 top-0 px-6 pt-8 lg:px-13.5 lg:pt-12">
        <Logo />
      </header>

      <main className="grid min-h-dvh grid-cols-1 items-center pb-12 pt-28 lg:grid-cols-2 lg:py-0">
        <section className="flex flex-col items-center gap-8 px-6">
          <AuthHeading />
          <AuthForm />
        </section>
        <AuthIllustration />
      </main>
    </div>
  )
}
