import { useState,useEffect } from "react"


const App = () =>{
const [message,setMessage]=useState("loading...");
const [file,setFile]=useState(null);
const[result,setResult]=useState("") ;
const[address,setAddress]=useState("")

useEffect(()=>{
fetch("http://127.0.0.1:8000/")
.then((response)=>response.json())
.then((data)=>setMessage(data.message));
},[])



const handleUpload =async()=>{
if(!file){
    setResult("chooose a photo first");
    return;
}
setResult("working ....")
setAddress("")
const formData = new FormData();
formData.append("file",file);
const response = await fetch("http://127.0.0.1:8000/cutout",{
    method:"POST",
    body:formData
});

if(response.ok){
const data = await response.blob();
    

const image = URL.createObjectURL(data);
setAddress(image)
}else{
    const data = await response.json()
setResult(data.detail)

}}

return (<>
<h1>welcome to my closet frontenddd</h1>
<p>{message}</p>

<input type="file"  onChange={(e)=>setFile(e.target.files[0])}/>

<button onClick={handleUpload}>Upload</button>


{address.length>0  &&<img src={address}/>}



<p>{result}</p>


</>)
}
export default App 