import request from "@/utils/request";
import type {Cart} from "@/types";

const api = '/dishes-service/cart'

export function getCartList() : Promise<Cart[]>{
  return request<Cart[],Cart[]>({
    url: api ,
    method: 'get'
  })
}

export function saveOrUpdate(cart: Cart) : Promise<Cart>{
  return request<any,any,Cart>({
    url: api ,
    method: 'post',
    data: cart
  })
}

export function deleteCart(ids: number []) : Promise<any>{
  return request<any,any>({
    url: api + `/${ids}`,
    method: 'post'
  })
}