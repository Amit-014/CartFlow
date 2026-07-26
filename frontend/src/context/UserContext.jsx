// // import React, { createContext, useContext, useEffect, useState } from 'react'
// // import { authDataContext } from './authContext'
// // import axios from 'axios'

// // export const userDataContext = createContext()
// // function UserContext({children}) {
// //     let [userData,setUserData] = useState("")
// //     let {serverUrl} = useContext(authDataContext)


// //    const getCurrentUser = async () => {
// //         try {
// //             let result = await axios.get(serverUrl + "/api/user/getcurrentuser",{withCredentials:true})

// //             setUserData(result.data)
// //             console.log(result.data)

// //         } catch (error) {
// //             setUserData(null)
// //             console.log(error)
// //         }
// //     }

// //     useEffect(()=>{
// //      getCurrentUser()
// //     },[])



// //     let value = {
// //      userData,setUserData,getCurrentUser
// //     }
    
   
// //   return (
// //     <div>
// //       <userDataContext.Provider value={value}>
// //         {children}
// //       </userDataContext.Provider>
// //     </div>
// //   )
// // }

// // export default UserContext

// import React, { createContext, useContext, useEffect, useState } from 'react'
// import { authDataContext } from './authContext'
// import axios from 'axios'

// export const userDataContext = createContext()

// function UserContext({ children }) {

//   const [userData, setUserData] = useState(null)
//   const { serverUrl } = useContext(authDataContext)

//   const getCurrentUser = async () => {
//     try {
//       const token = localStorage.getItem("token")

//       if (!token) {
//         setUserData(null)
//         return
//       }

//       const result = await axios.get(
//         serverUrl + "/api/user/getcurrentuser",
//         {
//           headers: {
//             Authorization: `Bearer ${token}`
//           }
//         }
//       )

//       setUserData(result.data)
//       console.log(result.data)

//     } catch (error) {
//       setUserData(null)
//       console.log(error)
//     }
//   }

//   useEffect(() => {
//     getCurrentUser()
//   }, [])

//   const value = {
//     userData,
//     setUserData,
//     getCurrentUser
//   }

//   return (
//     <userDataContext.Provider value={value}>
//       {children}
//     </userDataContext.Provider>
//   )
// }

// export default UserContext
import React, { createContext, useContext, useEffect, useState } from 'react'
import { authDataContext } from './authContext'
import axios from 'axios'

export const userDataContext = createContext()

function UserContext({ children }) {

  const [userData, setUserData] = useState(null)
  const { serverUrl } = useContext(authDataContext)

  const getCurrentUser = async () => {
    try {
      const token = localStorage.getItem("token")
      const result = await axios.get(
        serverUrl + "/api/user/getcurrentuser",
        {
          withCredentials: true,
          headers: token ? { Authorization: `Bearer ${token}` } : {}
        }
      )
      setUserData(result.data)
    } catch (error) {
      setUserData(null)
    }
  }

  useEffect(() => {
    getCurrentUser()
  }, [])

  return (
    <userDataContext.Provider value={{
      userData,
      setUserData,
      getCurrentUser
    }}>
      {children}
    </userDataContext.Provider>
  )
}

export default UserContext