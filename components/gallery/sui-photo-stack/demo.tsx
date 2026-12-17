import C from "./index"
const images = [new URL("./assets/0.jpg",import.meta.url).href,new URL("./assets/1.jpg",import.meta.url).href,new URL("./assets/2.jpg",import.meta.url).href,new URL("./assets/3.jpg",import.meta.url).href]
const titles = ["Summit","Still water","Mist","Dusk","Forest","Valley","Dawn","Horizon"]
export default function Demo(){
return <C photos={images.map((src,i)=>({src,id:String(i),alt:titles[i],name:titles[i],role:"Field notes · 0"+(i+1)}))}/>
}
