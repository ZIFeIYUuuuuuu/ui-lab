import React from "react";
import {createRoot} from "react-dom/client";
import C from "./components/apple-invites/index.tsx";
window.React=React;
function Demo(){
 const [value,set]=React.useState("");
 return <>
<div style={{height:innerWidth<600?240:390}}><C cardWidth={innerWidth<600?134:230} cardHeight={innerWidth<600?196:330} events={['lake','peak','sea'].map((key,id)=>({id,image:'./assets/'+key+'.jpg',title:['Lake day','Summit','Surf club'][id],location:['Dolomites','Alps','Pacific'][id],participants:[{avatar:'./assets/face.jpg'}]}))}/></div>
{value && <output className="break-all">{value}</output>}
</>;
}
createRoot(document.getElementById("root")!).render(<Demo/>);
