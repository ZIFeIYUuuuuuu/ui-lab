import C from "./index"
import {Mountain, Waves, Trees} from "lucide-react"
const images = [new URL("./assets/0.jpg",import.meta.url).href,new URL("./assets/1.jpg",import.meta.url).href,new URL("./assets/2.jpg",import.meta.url).href]
const titles = ["Summit","Still water","Mist","Dusk","Forest","Valley","Dawn","Horizon"]
export default function Demo(){
return <C height={innerWidth<600?264:392} tabs={images.map((image,i)=>({image,name:titles[i],icon:[<Mountain/>,<Waves/>,<Trees/>][i]}))}/>
}
