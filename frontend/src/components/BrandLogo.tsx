export default function BrandLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <img
      src="/internow-logo.png"
      alt="Internow logo"
      className={`object-contain ${className}`}
    />
  );
}
