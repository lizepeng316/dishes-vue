import axios from 'axios'
import { ElMessage } from 'element-plus'

const service = axios.create({
    baseURL:import.meta.env.VITE_APP_BASE_API
})
import {userTokenStore} from "@/stores/userTokenStore";
service.interceptors.request.use(config=>{
    config.headers.Authorization = userTokenStore().JWT
    //config.headers.Authorization = "eyJhbGciOiJIUzI1NiJ9.eyJpZCI6IjEyMyIsImlhdCI6MTc3NzQ0ODYxOCwiZXhwIjoxNzc3NDQ4NjE5fQ.JgZDXqHOXRODW8QrczvmECSPNyBKSAgKX-EcZOSp9Zs"
    return config
},e=>{
    console.log(e)
    return Promise.reject(e)
})

service.interceptors.response.use(resp=>{
    const {code,message,data} = resp.data
    if(code === 200){
        return Promise.resolve(data)
    }else if (code === 403){
        ElMessage.error(message + "3秒后请重新登录")
        userTokenStore().clear()
        setTimeout(() => {
            location.href = '/login'
        },3000)
        return Promise.reject(message)
    } else{
        ElMessage.error(message)
        return Promise.reject(message)
    }
},e =>{
    console.log(e)
    return Promise.reject(e)
})

export default service