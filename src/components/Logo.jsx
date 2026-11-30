export default function Logo({ size = 28 }) {
  return (
    <img
      src="https://media.base44.com/images/public/6a16a704372f371ea6c2ec25/f3882b009_Screenshot2026-06-01155131.png"
      alt="VocalIQ"
      style={{ width: size, height: size, borderRadius: size * 0.22 }}
      className="object-cover flex-shrink-0"
    />
  )
}