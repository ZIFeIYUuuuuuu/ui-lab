import C from "./index"
const images = [new URL("./assets/0.jpg",import.meta.url).href,new URL("./assets/1.jpg",import.meta.url).href,new URL("./assets/2.jpg",import.meta.url).href,new URL("./assets/3.jpg",import.meta.url).href,new URL("./assets/4.jpg",import.meta.url).href,new URL("./assets/5.jpg",import.meta.url).href,new URL("./assets/6.jpg",import.meta.url).href,new URL("./assets/7.jpg",import.meta.url).href]
const titles = ["Summit","Still water","Mist","Dusk","Forest","Valley","Dawn","Horizon"]
export default function Demo(){
return <C snap radius={innerWidth<600?92:168} items={images.map((image,i)=>({image,id:String(i),alt:titles[i]}))}/>
}
