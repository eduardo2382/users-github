const message = document.querySelector('.message')
const profile = document.querySelector('.profile')
const searchText = document.querySelector('.search-text')
const searchForm = document.querySelector('.form-search')

const cache = new Map()

//Eventos
searchForm.addEventListener('submit', async (e)=>{
    e.preventDefault()

    let userName = checkUser()

    if(userName){
        showMessage("Buscando usuário...")

        try{
            let user = await getUserOnGithub(userName)

            searchText.value = ''
            
            renderUserData(user)
        } catch(error){
            showMessage(`Erro ao buscar usuário: ${error.message}`)
        }

        return;
    }

    showMessage("Digite um nome de usuário.")
})

// Métodos
function checkUser(){
    let username = searchText.value.trim()

    if(username.length) return username

    return false
}

async function getUserOnGithub(username){
    let key = username.toLowerCase()

    if(cache.has(key)) return cache.get(key)

    try{
        let response = await fetch(`https://api.github.com/users/${encodeURIComponent(key)}`)
        
        if(!response.ok){
            if(response.status === 404) throw new Error("Usuário não encontrado.")

            if(response.status === 403 || response.status === 429){
                let remaining = response.headers.get("x-ratelimit-remaining")

                if(remaining === "0"){
                    let reset = new Date(response.headers.get("x-ratelimit-reset") * 1000);
                    throw new Error(`Limite de requisições atingido. Tente após ${reset.toLocaleTimeString()}.`);
                }

                throw new Error("Acesso negado ou muitas requisições. Tente novamente em instantes.");
            }

            if (response.status >= 500) throw new Error("A GitHub está instável. Tente novamente mais tarde.");

            throw new Error(`Erro inesperado (${response.status}).`);
        }

        let user = await response.json()

        cache.set(key, user)

        return user
    } catch(error){
        if(error instanceof TypeError) throw new Error("Falha de conexão. Verifique sua internet.")
        throw error
    }
}

async function renderUserData(userGithub){
    message.style.display = 'none'
    profile.style.display = 'block'

    let img = document.querySelector('.image-profile')
    img.src = userGithub.avatar_url
    img.alt = `Foto de perfil de ${userGithub.login}`

    document.querySelector('.name').innerText = userGithub.name || userGithub.login

    document.querySelector('.username').innerText = `@${userGithub.login}`

    document.querySelector('.followers').innerText = userGithub.followers

    document.querySelector('.following').innerText = userGithub.following

    document.querySelector('.address').innerText = userGithub.location || "Não informado"

    document.querySelector('.repositories-number').innerText = userGithub.public_repos
}

function showMessage(text){
    profile.style.display = 'none'
    message.style.display = 'flex'
    message.innerText = text
}

