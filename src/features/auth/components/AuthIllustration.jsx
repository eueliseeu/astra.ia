import illustration from '@/assets/auth-illustration.png'

export default function AuthIllustration() {
  return (
    <div className="hidden justify-center lg:flex lg:pr-22">
      <img
        src={illustration}
        alt="Ilustração de ondas e pôr do sol"
        draggable={false}
        className="aspect-21/25 w-full max-w-105 rounded-3xl object-cover"
      />
    </div>
  )
}
