import axios from 'axios'



export async function register({ username, email, password }) {
    const resp = await axios.post('https://literate-space-sniffle-779gp74569vpcwrgp-3000.app.github.dev/api/auth/register', {
        username, email, password
    }, {
        withCredentials: true
    })

    return resp.data
}

export async function login({ email, password }) {
    const resp = await axios.post('https://literate-space-sniffle-779gp74569vpcwrgp-3000.app.github.dev/api/auth/login', {
        email, password
    }, {
        withCredentials: true
    })

    return resp.data
}

export async function logout() {
    const resp = await axios.get('https://literate-space-sniffle-779gp74569vpcwrgp-3000.app.github.dev/api/auth/logout', {
        withCredentials:true
    })

    return resp.data
}

export async function getME() {
    try {
        const resp = await axios.get('https://literate-space-sniffle-779gp74569vpcwrgp-3000.app.github.dev/api/auth/get-me', {
            withCredentials: true
        })

        return resp.data
    } catch (error) {
        console.log(error)
        return null
    }
}