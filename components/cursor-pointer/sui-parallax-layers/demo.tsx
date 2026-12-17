import C from "./index"
const images = [new URL("./assets/0.jpg",import.meta.url).href]
export default function Demo(){
return <C className="h-80 w-full overflow-hidden rounded-3xl" direction="both" pointerParallax range={32} layers={[{id:"peak",depth:0.3,content:<img src={images[0]} alt="Summit" className="size-full scale-125 object-cover"/>},{id:"type",depth:1,content:<strong className="grid size-full place-items-center text-6xl tracking-tighter text-white">ALPINE</strong>}]}/>
}
