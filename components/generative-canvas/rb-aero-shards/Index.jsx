import AeroShards from './AeroShards.jsx'

export default function Index() {
  return (
    <div className="relative h-dvh w-full overflow-hidden bg-black">
      <AeroShards onError={error => console.error(error)} />
    </div>
  )
}
