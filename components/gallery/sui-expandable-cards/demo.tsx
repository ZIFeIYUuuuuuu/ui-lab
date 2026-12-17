import C from "./index"
const images = [new URL("./assets/0.jpg",import.meta.url).href,new URL("./assets/1.jpg",import.meta.url).href,new URL("./assets/2.jpg",import.meta.url).href]
const titles = ["Summit","Still water","Mist","Dusk","Forest","Valley","Dawn","Horizon"]
export default function Demo(){
return <C cards={images.map((image,id)=>({image,id,title:titles[id],content:["Granite walls catch the last light above the snow line.","A still lake mirrors the ridge before the first boat leaves.","Morning mist settles between the wooded hills."][id]}))}/>
}
