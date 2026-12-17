
import { useState,useEffect } from "react"
import{supabase} from './supabaseClient'

const Login =()=>{
const[email,setEmail]=useState("")
const[password,setPassword]=useState("")
const[message,setMessage]=useState("")



const handleLogin= async ()=>{

try{
const { data, error } = await supabase.auth.signInWithPassword({
  email: email.trim().toLowerCase(),
  password: password
})
if(error){
    setMessage(error.message)
}else{
    setMessage("logged in!")
}

}catch(err){
    setMessage("could not reach the server , please try again")
}



}

const handleRegister = async () => {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password: password
    })
    if (error) {
      setMessage(error.message)
    } else {
      setMessage("account created!")
    }
  } catch (err) {
    setMessage("could not reach the server , pls try again")
  }
}















return(<>
<div >
<input type="email" placeholder="enter your email" onChange={(e)=>{setEmail(e.target.value)}} value={email}/>
<input type="password" placeholder="enter your password" onChange={(e)=>{setPassword(e.target.value)}} value={password}/>
<button onClick={handleLogin}>Login</button>
<p>{message}</p>

<h3>dont have an account ? click here to Sign Up </h3>
<button onClick={handleRegister}>Sign Up</button>

</div>



</>)
}
export default Login