import { forwardRef, type ComponentProps } from "react"
export type ImageProps = ComponentProps<"img"> & { fill?: boolean }
export default forwardRef<HTMLImageElement, ImageProps>(function Image({fill,style,...props},ref) {
  return <img {...props} ref={ref} style={fill ? {position:"absolute",inset:0,width:"100%",height:"100%",...style} : style}/>
})
