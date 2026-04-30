export interface LoginUser {
    username: string
    password: string
    uuid: string
    code: string
}

export interface TokenInfo {
    username: string
    jwt: string
}

export interface Code {
    uuid: string
    codeUrl: string
}