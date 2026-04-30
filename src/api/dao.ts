import service from '@/utils/request'
import type { Dict,IngredientsSearchParam, Ingredients,Page } from '@/types'

export const addIngredients = (form: Ingredients) => {
  return service<any,any,Ingredients>({
    url:"/dishes-service/ingredients",
    method:'post',
    data:form
  })
}

export const updateIngredients = (form:Ingredients) =>{
  return service<any,any,Ingredients>({
    url:"/dishes-service/ingredients/"+form.id,
    method:'post',
    data:form
  })
}

export const deleteIngredients = (id:number) =>{
  return service<any,any,Ingredients>({
    url:"/dishes-service/ingredients/delete?id="+id,
    method:'post'
  })
}

export const getDictList = (type: string) =>{
  return service<Dict[],Dict[]>({
    url: '/dishes-service/dicts',
    method: 'get',
    params: { type }
  })
}

export const getIngredientsList = (params: IngredientsSearchParam,pageNum: number,pageSize: number) =>{
  return service<Page<Ingredients>,Page<Ingredients>>({
    url: '/dishes-service/ingredients/list',
    method: 'get',
    params: {
      pageNum,
      pageSize,
      ...params
    }
  })
}

export const getByType = (type: string) =>{
  return service<Ingredients[],Ingredients[]>({
    url: '/dishes-service/ingredients/getByType?type=' + type,
    method: 'get'
  })
}


