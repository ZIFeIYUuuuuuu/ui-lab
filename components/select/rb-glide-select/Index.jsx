import GlideSelect from './GlideSelect.jsx'

export default function Index() {
  return <GlideSelect options={['Draft', 'Review', 'Published']} defaultValue="Draft" />
}
