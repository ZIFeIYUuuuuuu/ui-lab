import React,{useState} from "react";
import { Drawer } from "vaul";
import "./drawer.css";

const fullRoutes=[.32,.62,.9];
const stageNames=["预览","协作检查","完整校样"];

function Pane({ header, details, snapPoints, current, setCurrent, children, onRelease, trigger }) {
  const [on,setOn]=useState(false);
  return <Drawer.Root open={on} onOpenChange={setOn} snapPoints={snapPoints} activeSnapPoint={current} setActiveSnapPoint={setCurrent} onRelease={onRelease}>
    <Drawer.Trigger asChild><button type="button">{trigger}</button></Drawer.Trigger>
    <Drawer.Portal>
      <Drawer.Overlay className="qe-drawer-shade" />
      <Drawer.Content className="qe-drawer-content">
        <Drawer.Handle className="qe-drawer-grip" />
        <Drawer.Title>{header}</Drawer.Title>
        <Drawer.Description>{details}</Drawer.Description>
        {children}
        <Drawer.Close asChild><button type="button">关闭面板</button></Drawer.Close>
      </Drawer.Content>
    </Drawer.Portal>
  </Drawer.Root>
}

export function GestureBranchDrawer({ avoid }) {
  const [point,setPoint]=useState(.32);
  const [release,setRelease]=useState("等待释放");
  const routes=avoid?[.32,.9]:fullRoutes;
  return <Pane header="触控面板的分支" details="从把手慢拖并松开，也可以通过键盘按钮选择同一分支。"
    snapPoints={routes} current={point} setCurrent={setPoint} trigger="打开流程面板"
    onRelease={(event,keepOpen)=>setRelease(keepOpen?"已释放 · 进入最近可用停靠":"已释放 · 关闭")}>
    <p role="status">停靠 {Math.round(Number(point)*100)}% · {release}</p>
    <div className="fn-row" aria-label="选择分支" role="group">
      {fullRoutes.map((snap,i)=><button type="button" key={snap} aria-pressed={point===snap} onClick={()=>setPoint(avoid && snap === .62 ? .9 : snap)}>{stageNames[i]}</button>)}
    </div>
  </Pane>;
}

export function ReadingSnapDrawer({ avoid }) {
  const [detail,setDetail]=useState(false);
  const [point,setPoint]=useState(.39);
  return <Pane header="印刷交付说明" details="先停在摘要，打开长说明。观察当前读段与面板层级是否跳动。"
    snapPoints={[.39,.82]} current={point} setCurrent={setPoint} trigger="打开交付说明">
    <p role="status">当前停靠 {Math.round(Number(point)*100)}%</p>
    <div className="fn-row">
      <button type="button" onClick={()=>setPoint(point === .39 ? .82 : .39)}>切换停靠层级</button>
      <button type="button" aria-expanded={detail} onClick={()=>{
        setDetail(!detail);
        if(avoid) setPoint(detail ? .39 : .82);
      }}>{detail?"收起长说明":"展开长说明"}</button>
    </div>
    {detail&& <div className="qe-drawer-text">
      {[1,2,3,4,5,6].map(number=><p key={number}>步骤 {number} · 核对油墨、装订和工坊签收，每一项保存原档。</p>)}
    </div>}
  </Pane>;
}
