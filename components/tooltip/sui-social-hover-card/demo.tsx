import C from "./index"
const images = [new URL("./assets/8.jpg",import.meta.url).href]
export default function Demo(){
return <C placement="bottom" profile={{id:"ava",avatar:images[0],name:"Ava Lane",handle:"avalane",verified:true,bio:"Photographer in the Pacific Northwest."}}/>
}
