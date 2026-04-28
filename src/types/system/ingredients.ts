export interface IngredientsSearchParam {
    name?: string,
    type?: string,
}

export interface Ingredients {
    id?: number,
    name: string,
    type: string,
    url: string,
    remark: string,
    createTime?: string,
    updateTime?: string,
}