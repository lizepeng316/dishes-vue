export interface DishesSearchParam {
    name?: string,
    main?: string | number,
    minor?: string | number,
    seasoning?: string | number
}

export interface Dishes {
    id?: number,
    name?: string,
    main?: string | number,
    mainNum: string | number,
    minor?: string | number,
    minorNum: string | number,
    seasoning?: string | number,
    seasoningNum: string | number,
    url?: string,
    remark?: string,
    createTime?: string,
    updateTime?: string,
    mainName?: string,
    minorName?: string,
    seasoningName?: string
}