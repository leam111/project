import { useState,useEffect } from "react"


const App = () =>{
const [message,setMessage]=useState("loading...");

useEffect(()=>{

fetch("http://127.0.0.1:8000/")
.then((response)=>response.json())
.then((data)=>setMessage(data.message));
},[])





return (<>

<h1>welcome to my closet frontenddd</h1>
<p>{message}</p>


</>)


}
export default App 