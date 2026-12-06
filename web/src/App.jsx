import { useState,useEffect } from "react"


const App = () =>{
const [message,setMessage]=useState("loading...");
const [file,setFile]=useState(null);
const[result,setResult]=useState("") ;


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
const formData = new FormData();
formData.append("file",file);

const response = await fetch("http://127.0.0.1:8000/uploadpic",{
    method:"POST",
    body:formData
});
const data = await response.json();
if(response.ok){
    setResult(data.filename+":"+data.size_bytes+" bytes");
}else{
    setResult(data.detail) //meaning itll show the error message thats from the backend aka :         raise HTTPException(status_code=400, detail="Please upload a JPG, PNG or WEBP photo.")
}}

return (<>
<h1>welcome to my closet frontenddd</h1>
<p>{message}</p>

<input type="file" accept="image/*" onChange={(e)=>setFile(e.target.files[0])}/>

<button onClick={handleUpload}>Upload</button>
<p>{result}</p>
</>)
}
export default App 