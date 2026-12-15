import FlipCard from './FlipCard.jsx'

export default function Index() {
  return (
    <FlipCard
      width={260}
      height={190}
      front={<img className="size-full object-cover" src="/grace-hopper.jpg" alt="Grace Hopper" />}
      back={<strong className="grid size-full place-items-center">Grace Hopper</strong>}
    />
  )
}
