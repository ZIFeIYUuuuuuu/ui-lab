import C from "./index"
const images = [new URL("./assets/0.jpg",import.meta.url).href]
export default function Demo(){
return <C trigger={<button className="rounded-full bg-black px-5 py-3 text-white">Alpine journal ↗</button>} title="Alpine journal" preview={<img className="h-24 w-full object-cover" src={images[0]} alt="Summit"/>} meta="Photo essay"/>
}
