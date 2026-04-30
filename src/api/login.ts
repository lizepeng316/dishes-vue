import request from "@/utils/request";
import type { Code,LoginUser,TokenInfo } from "@/types";

const api = '/auth-service'

export function getCode() : Promise<Code>{
  return request<Code,Code>({
    url: api + '/code/getCode',
    method: 'get'
  })
}

export function login(loginUser: LoginUser) : Promise<TokenInfo>{
  return request<TokenInfo,TokenInfo,LoginUser>({
    url: api + '/user/login',
    method: 'post',
    data: loginUser
  })
}