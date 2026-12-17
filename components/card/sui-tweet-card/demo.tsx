import { SmoothTweet } from "./index"
import post from "./assets/post.json"
export default function Demo() {
  return <SmoothTweet tweet={{...post,user:{...post.user,profile_image_url_https:"./assets/avatar.jpg"}}}/>
}
