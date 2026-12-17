import C from "./index"
export default function Demo() {
  return <div className="w-full"><div className="flex -space-x-2 justify-center">{[1,2,6].map(photo=><img key={photo} alt="" className="size-9 rounded-full object-cover ring-2 ring-white" src={`./assets/${photo}.jpg`}/>)}</div><C height="270px" reviews={["Noah","Sofia","Alex"].map((author,index)=>({id:index,author,title:["A quieter workspace","Ready for travel","Made to last"][index],body:["The soft ear pads make long sessions comfortable.","They fold neatly into my carry-on.","Still using these every day after two years."][index]}))}/></div>
}
