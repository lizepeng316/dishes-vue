import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type {TokenInfo} from "@/types";

export const userTokenStore = defineStore('tokenStore', () => {
    //state
    const tokenInfo = ref<TokenInfo>({
        username: '',
        jwt: ''
    })

    //getters
    const USERNAME = computed(() => tokenInfo.value.username)
    const JWT = computed(() => tokenInfo.value.jwt)

    //actions
    const setToken = (token: TokenInfo) => {
        tokenInfo.value = token
    }

    const clear = () => {
        tokenInfo.value = {
            username: '',
            jwt: ''
        }
    }

    return {tokenInfo,USERNAME,JWT,setToken,clear}
},{
    persist: {
        key:'token',
        storage: sessionStorage
    }
})