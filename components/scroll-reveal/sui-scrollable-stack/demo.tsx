import C from "./index"
export default function Demo() {
  return <C cardHeight={270} items={["Lake","Summit","Valley"].map((name,index)=>({id:name,name,handle:"@"+name.toLowerCase(),href:"#"+name,image:`./assets/${[3,4,0][index]}.jpg`,avatar:`./assets/${[1,2,6][index]}.jpg`}))}/>
}
