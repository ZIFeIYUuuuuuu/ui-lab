import React from "react"
import { MagicTweet as Demo } from "./tweet-card.tsx"
import photo from "./assets/0.jpg"
import tweet from "./tweet.json"
import "./style.css"

export default function Index() {
  return <main><Demo tweet={{...tweet,user:{...tweet.user,profile_image_url_https:photo}}} /></main>
}
