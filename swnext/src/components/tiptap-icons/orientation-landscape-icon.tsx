import { memo } from "react"

type SvgProps = React.ComponentPropsWithoutRef<"svg">

export const OrientationLandscapeIcon = memo(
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
          d="M8 7C9.65685 7 11 8.34315 11 10C11 11.6569 9.65685 13 8 13C6.34315 13 5 11.6569 5 10C5 8.34315 6.34315 7 8 7ZM8 9C7.44772 9 7 9.44772 7 10C7 10.5523 7.44772 11 8 11C8.55228 11 9 10.5523 9 10C9 9.44772 8.55228 9 8 9Z"
          fill="currentColor"
        />
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M20 3C21.6569 3 23 4.34315 23 6V18C23 19.6569 21.6569 21 20 21H4C2.34315 21 1 19.6569 1 18V6C1 4.34315 2.34315 3 4 3H20ZM17.4854 13.1211C17.0949 12.7307 16.4618 12.7309 16.0713 13.1211L10.1924 19H20C20.5523 19 21 18.5523 21 18V16.6357L17.4854 13.1211ZM4 5C3.44772 5 3 5.44772 3 6V18C3 18.5523 3.44772 19 4 19H7.36426L14.6572 11.707C15.8288 10.5358 17.7279 10.5356 18.8994 11.707L21 13.8076V6C21 5.44772 20.5523 5 20 5H4Z"
          fill="currentColor"
        />
      </svg>
    )
  }
)

OrientationLandscapeIcon.displayName = "OrientationLandscapeIcon"
