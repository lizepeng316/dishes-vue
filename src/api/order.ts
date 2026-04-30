import request from "@/utils/request";
import type {Order, OrderItem, OrderForm, Page} from "@/types";

const api = '/order-service'

export function createOrder(orderForm: OrderForm) : Promise<any>{
  return request<any,any,OrderForm>({
    url: api + '/order',
    method: 'post',
    data: orderForm
  })
}

export function getOrderList(pageNum: number,pageSize: number,form:Order) : Promise<Page<Order>>{
  return request<Page<Order>,Page<Order>>({
    url: api + '/order/list',
    method: 'get',
      params: {
        pageNum,
        pageSize,
        ...form
      }
  })
}