import Image from "next/image";

type LogoProps = {
  className?: string;
  variant?: "mark" | "wordmark" | "wordmark-dark";
};

export function Logo({
  className = "h-10 w-auto",
  variant = "mark",
}: LogoProps) {
  if (variant === "wordmark") {
    return (
      <Image
        src="/brand/logo-retangular-branco.webp"
        alt="DanzÁfrica Mandén"
        width={280}
        height={96}
        className={className}
        priority
      />
    );
  }

  if (variant === "wordmark-dark") {
    return (
      <Image
        src="/brand/logo-retangular-marrom.webp"
        alt="DanzÁfrica Mandén"
        width={280}
        height={96}
        className={className}
      />
    );
  }

  return (
    <Image
      src="/brand/logo-quadrada-branco.webp"
      alt="DanzÁfrica Mandén"
      width={80}
      height={80}
      className={className}
      priority
    />
  );
}
