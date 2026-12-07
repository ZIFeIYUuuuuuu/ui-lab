import React, {useState} from "react";
import {SwipeableList, SwipeableListItem, SwipeAction, TrailingActions, LeadingActions, Type} from "react-swipeable-list";
import "react-swipeable-list/dist/styles.css";
import "./styles.css";

const tickets = ["线装样本","胶装样本"];
export default function BindingTickets({avoid=false}) {
  const [decisions,setDecisions] = useState({});
  function decide(ticket,value){setDecisions(v=>({...v,[ticket]:value}));}
  return <section className="fn-lab"><h3>装订校样签</h3>
    <SwipeableList type={Type.IOS} threshold={0.3} fullSwipe={false}>
      {tickets.map(ticket=><SwipeableListItem key={ticket}
        leadingActions={<LeadingActions><SwipeAction Tag="button" onClick={()=>decide(ticket,"签收")}>签收</SwipeAction></LeadingActions>}
        trailingActions={<TrailingActions><SwipeAction Tag="button" onClick={()=>decide(ticket,"退校")}>退校</SwipeAction></TrailingActions>}>
        <div style={{padding:12,width:"100%",position:"relative",background:"#f4f0e7",
          borderLeft:"5px solid #6b8064",boxShadow:avoid?"none":"0 2px 6px #20382044"}}>
          <strong>{ticket}</strong> · {decisions[ticket] || "待校"}
        </div>
      </SwipeableListItem>)}
    </SwipeableList>
    <label>直接签收
      <select defaultValue="" onChange={e=>{if(e.target.value)decide(e.target.value,"签收")}}>
        <option value="">选择校样</option>{tickets.map(t=><option key={t}>{t}</option>)}</select>
    </label>
    <output>{Object.entries(decisions).map(([t,v])=>t+" · "+v).join(" / ")}</output>
  </section>
}
