import { useState,useEffect } from "react"


const App = () =>{
const [message,setMessage]=useState("loading...");
const [file,setFile]=useState(null);
const[result,setResult]=useState("") ;
const[address,setAddress]=useState("")
const[category,setCategory]=useState("top")
const[name,setName]=useState("")
const[items,setItems]=useState([])



useEffect(() => {
  fetch("http://127.0.0.1:8000/getAll")
    .then((response) => response.json())
    .then((data) => setItems(data))
}, [])




const handleUpload =async()=>{
if(!file){
    setResult("chooose a photo first");
    return;
}
if(name.trim()===""){
    setResult("give your item a name");
    return;
}


setResult("working ....")
setAddress("")
const formData = new FormData();
formData.append("file",file );
formData.append("name",name);
formData.append("category",category)

const response = await fetch("http://127.0.0.1:8000/cutout",{
    method:"POST",
    body:formData
});

const data = await response.json();

if(response.ok){
    setAddress(data.url)
    setResult("cutout done")
}else{
    setResult(data.detail)
}
}

return (<>
<h1>welcome to my closet frontenddd</h1>
<p>{message}</p>

<p>Name:</p>
<input type="text" value ={name} onChange={(e)=>setName(e.target.value)}/>

<select value={category} onChange={(e)=> setCategory(e.target.value)}>
<option value='top'>Top</option>
<option value="bottom">Bottom</option>
</select>

<p>Photo</p>
<input type="file"  onChange={(e)=>setFile(e.target.files[0])}/>

<button onClick={handleUpload}>Upload</button>

<p>{result}</p>

{address.length>0  &&<img src={address}/>}

<p>you chose {category}</p>
<p>your name is {name}</p>



{items.map((item) => (
  <div key={item.id}>
    <img src={item.url} width="150" />
    <p>{item.name} ({item.category})</p>
  </div>
))}





</>)
}
export default App