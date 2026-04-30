import request from "@/utils/request";
import type {Dishes, DishesSearchParam, Page} from "@/types";

const api : string = '/dishes-service/dishes'

export const getDishesList = (pageNum: number,pageSize: number,searchForm: DishesSearchParam) =>{
  return request<Page<Dishes>,Page<Dishes>>({
    url: api + '/list',
    method: 'get',
    params: {
      pageNum,
      pageSize,
      ...searchForm
    }
  })
}

export const addDishes = (form: Dishes) => {
  return request<any,any,Dishes>({
    url:api,
    method:'post',
    data:form
  })
}

export function updateDishes(form: Dishes) {
  return request<any,any,Dishes>({
    url:api + `/${form.id}`,
    method:'post',
    data:form
  })
}

export function deleteDishes(id: number) {
  return request<any>({
    url:api + `/delete?id=${id}`,
    method:'post'
  })
}