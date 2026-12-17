import React from "react"
import {mountReactDemo} from "../../_shared/mount-react.jsx"
import * as UI from "./poll-widget"

window.React = React
const options = ["Morning","Evening"].map(label=>({id:label,label}))
function Demo(){

  const [selection, setSelection] = React.useState<string[]>([])
  const votes = Object.fromEntries(selection.map(id => [id, 1]))
  return (
    <UI.PollWidget question="When do you focus best?" options={options}
      onVote={setSelection} hasVoted={selection.length > 0} votes={votes}>
      <UI.PollWidget.Content className="w-80">
        <UI.PollWidget.Question/>
        <UI.PollWidget.Options>
          {options.map(option => <UI.PollWidget.Option key={option.id} value={option.id}/>)}
        </UI.PollWidget.Options>
        <UI.PollWidget.Results/>
        <UI.PollWidget.Submit/>
      </UI.PollWidget.Content>
    </UI.PollWidget>
  )
}
mountReactDemo(Demo)
