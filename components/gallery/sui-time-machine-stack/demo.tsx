import C from "./index"
const images = [new URL("./assets/0.jpg",import.meta.url).href,new URL("./assets/1.jpg",import.meta.url).href,new URL("./assets/2.jpg",import.meta.url).href,new URL("./assets/3.jpg",import.meta.url).href,new URL("./assets/4.jpg",import.meta.url).href]
const titles = ["Summit","Still water","Mist","Dusk","Forest","Valley","Dawn","Horizon"]
export default function Demo(){
return <C items={images.map((src,i)=>({id:String(i),content:<img className="h-52 w-full object-cover" src={src} alt={titles[i]}/>}))}/>
}
