 import React, { useState, useContext } from 'react'
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Logo from "../assets/logo.png"
import { useNavigate } from 'react-router-dom'
import google from '../assets/google.png'
import { IoEyeOutline, IoEye } from "react-icons/io5";
import { authDataContext } from '../context/authContext';
import axios from 'axios';
import { signInWithPopup } from 'firebase/auth';
import { auth, provider } from '../../utils/Firebase';
import { userDataContext } from '../context/UserContext';
import Loading from '../component/Loading';

function Login() {

    let [show, setShow] = useState(false)
    let [email, setEmail] = useState("")
    let [password, setPassword] = useState("")
    let [loading, setLoading] = useState(false)

    let { serverUrl } = useContext(authDataContext)
    let { getCurrentUser } = useContext(userDataContext)

    let navigate = useNavigate()

    // ✅ LOGIN
   const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
        let result = await axios.post(
            serverUrl + '/api/auth/login',
            { email, password },
            { withCredentials: true }
        )

        console.log(result.data)

        // ✅ SAVE TOKEN
        localStorage.setItem("token", result.data.token)

        await getCurrentUser()

        toast.success("User Login Successful")
        navigate("/")

    } catch (error) {
        console.log(error)
        toast.error(error.response?.data?.message || "Login Failed")
    } finally {
        setLoading(false)
    }
}
    // ✅ GOOGLE LOGIN
    const googlelogin = async () => {
        try {
            setLoading(true)

            const response = await signInWithPopup(auth, provider)
            let user = response.user

            let name = user.displayName;
            let email = user.email

            const result = await axios.post(
                serverUrl + "/api/auth/googlelogin",
                { name, email },
                { withCredentials: true }
            )

            console.log(result.data)

            localStorage.setItem("token", result.data.token)
            await getCurrentUser()   // 🔥 IMPORTANT FIX
            toast.success("Google Login Successful")
            navigate("/")

        } catch (error) {
            if (error.code !== 'auth/popup-closed-by-user') {
                toast.error("Google Login Failed")
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='w-[100vw] h-[100vh] bg-gradient-to-l from-[#141414] to-[#0c2025] text-[white] flex flex-col items-center justify-start'>

            <div className='w-[100%] h-[80px] flex items-center px-[30px] gap-[10px] cursor-pointer' onClick={() => navigate("/")}>
                <img className='w-[40px]' src={Logo} alt="" />
                <h1 className='text-[22px] font-sans '>CartFlow</h1>
            </div>

            <div className='w-[100%] h-[100px] flex items-center justify-center flex-col gap-[10px]'>
                <span className='text-[25px] font-semibold'>Login Page</span>
                <span className='text-[16px]'>Welcome to CartFlow, Place your order</span>
            </div>

            <div className='max-w-[600px] w-[90%] h-[500px] bg-[#00000025] border border-[#96969635] rounded-lg shadow-lg flex items-center justify-center'>

                <form onSubmit={handleLogin} className='w-[90%] h-[90%] flex flex-col items-center gap-[20px]'>

                    {/* Google Login */}
                    <div
                        className='w-[90%] h-[50px] bg-[#42656cae] rounded-lg flex items-center justify-center gap-[10px] cursor-pointer'
                        onClick={googlelogin}
                    >
                        <img src={google} alt="" className='w-[20px]' />
                        Login account with Google
                    </div>

                    <div className='w-full flex items-center gap-[10px]'>
                        <div className='w-full h-[1px] bg-[#96969635]'></div>
                        OR
                        <div className='w-full h-[1px] bg-[#96969635]'></div>
                    </div>

                    <div className='w-[90%] flex flex-col gap-[15px] relative'>

                        <input
                            type="email"
                            placeholder='Email'
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className='w-full h-[50px] border border-[#96969635] rounded-lg bg-transparent px-[20px]'
                        />

                        <input
                            type={show ? "text" : "password"}
                            placeholder='Password'
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className='w-full h-[50px] border border-[#96969635] rounded-lg bg-transparent px-[20px]'
                        />

                        {!show ? (
                            <IoEyeOutline
                                className='absolute right-[5%] top-[65px] cursor-pointer'
                                onClick={() => setShow(true)}
                            />
                        ) : (
                            <IoEye
                                className='absolute right-[5%] top-[65px] cursor-pointer'
                                onClick={() => setShow(false)}
                            />
                        )}

                        <button className='w-full h-[50px] bg-[#6060f5] rounded-lg mt-[20px]'>
                            {loading ? <Loading /> : "Login"}
                        </button>

                        <p>
                            You haven't any account?{" "}
                            <span
                                className='text-[#5555f6cf] cursor-pointer'
                                onClick={() => navigate("/signup")}
                            >
                                Create New Account
                            </span>
                        </p>

                    </div>
                </form>
            </div>
        </div>
    )
}

export default Login