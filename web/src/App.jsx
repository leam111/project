import { useState,useEffect } from "react"


const App = () =>{
const [message,setMessage]=useState("loading...");
const [file,setFile]=useState(null);
const[result,setResult]=useState("") ;
const[address,setAddress]=useState("")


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

const data = await response.json();

if(response.ok){
    setAddress(data.url)
    setResult("cutout done")
}else{
    setResult("error in cutout")
}




}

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