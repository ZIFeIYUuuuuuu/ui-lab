import C from "./index"
export default function Demo() {
  const scroll = React.useRef(null)
  return <div ref={scroll} className="h-72 w-full overflow-y-auto"><div style={{paddingTop:100,paddingBottom:220}}><C container={scroll} offset={["start end","end center"]} className="w-full" viewBox="0 0 300 180" stroke="#6152db" strokeWidth={4} path="M10 140 C70 150 125 10 75 40 S90 180 165 95 S215 125 290 20"/></div></div>
}
