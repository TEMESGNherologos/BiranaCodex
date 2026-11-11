import { memo } from "react"

type SvgProps = React.ComponentPropsWithoutRef<"svg">

export const OrientationPortraitIcon = memo(
  ({ className, ...props }: SvgProps) => {
    return (
      <svg
        width="24"
        height="24"
        className={className}
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
        {...props}
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M10 5C11.6569 5 13 6.34315 13 8C13 9.65685 11.6569 11 10 11C8.34315 11 7 9.65685 7 8C7 6.34315 8.34315 5 10 5ZM10 7C9.44772 7 9 7.44772 9 8C9 8.55228 9.44772 9 10 9C10.5523 9 11 8.55228 11 8C11 7.44772 10.5523 7 10 7Z"
          fill="currentColor"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M18 1C19.6569 1 21 2.34315 21 4V20C21 21.6569 19.6569 23 18 23H6C4.34315 23 3 21.6569 3 20V4C3 2.34315 4.34315 1 6 1H18ZM16.707 15.1211C16.3165 14.7308 15.6834 14.7308 15.293 15.1211L9.41406 21H18C18.5523 21 19 20.5523 19 20V17.4141L16.707 15.1211ZM6 3C5.44772 3 5 3.44772 5 4V20C5 20.5523 5.44772 21 6 21H6.58594L13.8789 13.707C15.0504 12.5357 16.9496 12.5357 18.1211 13.707L19 14.5859V4C19 3.44772 18.5523 3 18 3H6Z"
          fill="currentColor"
        />
      </svg>
    )
  }
)

OrientationPortraitIcon.displayName = "OrientationPortraitIcon"
