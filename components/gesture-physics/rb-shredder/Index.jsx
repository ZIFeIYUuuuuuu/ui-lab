import Shredder from './Shredder.jsx'

export default function Index() {
  return (
    <Shredder
      height={260}
      fallHeight={100}
      loopAfterDelete
      items={[{ id: 'Draft.pdf' }, { id: 'Notes.txt' }]}
      renderItem={item => <div className="rounded-xl bg-zinc-800 px-5 py-3">{item.id}</div>}
    />
  )
}
