import C from "./index"
export default function Demo() {
  const [tokens,setTokens] = React.useState([{symbol:"ETH",name:"Ethereum"},{symbol:"USDC",name:"USD Coin"}])
  const [value,setValue] = React.useState("1")
  return <C from={tokens[0]} to={tokens[1]} amount={value} onAmountChange={setValue} onFlip={()=>setTokens([...tokens].reverse())} status="idle" onSubmit={()=>setValue("")}/>
}
