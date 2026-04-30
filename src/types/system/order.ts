export interface Order{
    id?: number,
    orderNo?: string,
    userId?: number|string,
    status?: number,
    prepareTime?: string,
    createTime?: string,
    cancelTime?: string,
    cancelReason?: string,
}

export interface OrderItem{
    id?: number,
    orderNo?: string,
    dishesId?: number,
    dishesNum?: number,
}

export interface OrderForm{
    prepareTime?: string,
    itemList?: OrderItem[],
}