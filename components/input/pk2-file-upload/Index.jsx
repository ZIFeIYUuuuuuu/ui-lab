import React from "react"
import * as Kit from "./file-upload.tsx"

export default function Demo() {
  const [value, setValue] = React.useState("")
  return <main><Kit.FileUpload onFilesAdded={files=>setValue(files.map(file=>file.name).join("、"))}><Kit.FileUploadTrigger className="w-full rounded-xl border border-dashed p-8">{value||"选择文件或拖到这里"}</Kit.FileUploadTrigger><Kit.FileUploadContent>松开添加文件</Kit.FileUploadContent></Kit.FileUpload></main>
}
