export default function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="28" height="28" rx="7" fill="var(--color-primary)" />
      <path
        d="M8.5 10.5C8.5 8.84315 9.84315 7.5 11.5 7.5H19.5V11H12.25C11.8358 11 11.5 11.3358 11.5 11.75C11.5 12.1642 11.8358 12.5 12.25 12.5H16.5C18.1569 12.5 19.5 13.8431 19.5 15.5V17.5C19.5 19.1569 18.1569 20.5 16.5 20.5H8.5V17H15.75C16.1642 17 16.5 16.6642 16.5 16.25C16.5 15.8358 16.1642 15.5 15.75 15.5H11.5C9.84315 15.5 8.5 14.1569 8.5 12.5V10.5Z"
        fill="#ffffff"
      />
    </svg>
  );
}
