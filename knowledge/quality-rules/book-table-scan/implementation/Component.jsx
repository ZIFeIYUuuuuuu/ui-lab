import React from "react";
import {DataGrid} from "@mui/x-data-grid";
import "./styles.css";

const rows=[{id:1,job:"排版",amount:42.5},{id:2,job:"退印",amount:-5.75},{id:3,job:"付印",amount:125.2}];
export default function AmountGrid({avoid=false}) {
  const columns=[{field:"job",headerName:"工序",flex:1,minWidth:76},{field:"amount",headerName:"金额（元）",type:"number",
    flex:1,minWidth:95,align:avoid?"left":"right",headerAlign:avoid?"left":"right",valueFormatter:v=>avoid?String(v):Number(v).toFixed(2)}];
  return <section className="fn-lab"><h3>印务结算流水</h3><div style={{height:225,width:"100%",minWidth:0}}>
    <DataGrid rows={rows} columns={columns} rowHeight={48} hideFooter disableColumnMenu
      initialState={{sorting:{sortModel:[{field:"amount",sort:"asc"}]}}} />
  </div></section>
}
