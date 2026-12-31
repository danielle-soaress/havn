export type PhotoFile = { wide: string; small: string }

function Photo({ file, className }: { file: PhotoFile; className?: string }) {
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={file.small} />
      <img src={file.wide} alt="" fetchPriority="high" className={className} />
    </picture>
  )
}

export default Photo
