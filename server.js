import http from 'node:http'
import fs from 'node:fs/promises'

const server = http.createServer(async (request, ans) => {
    const {method, url} = request

    if (url === '/inventory' && method === 'GET') {
        const data = await fs.readFile('./inventory.json', 'utf-8')
        const inv = JSON.parse(data)
        
        const html = await fs.readFile('./index.html', 'utf-8')
        const rows = inv.map((item) => `<tr><td>${item.id}</td><td>${item.nome}</td><td>${item.categoria}</td><td>${item.qtd}</td>`).join(``)
        const replaced = html.replace('{{TABELA}}', rows)


        ans.setHeader('Content-Type', 'text/html')
        ans.writeHead(200)
        ans.end(replaced)
    } else if (url === '/add' && method === 'POST') {
        let data = ''
        request.on('data', (chunk) => data += chunk.toString())
        request.on('end', async () => {
            const iDt = new URLSearchParams(data)

            const nIn = iDt.get('nome')
            const nIc = iDt.get('categoria')
            const nIq = iDt.get('qtd')

            const nI = {
                id: Date.now(),
                nome: nIn,
                categoria: nIc,
                qtd: nIq
            }

            const dat = await fs.readFile('./inventory.json', 'utf-8')
            const inv = JSON.parse(dat)
            inv.push(nI)

            await fs.writeFile('./inventory.json', JSON.stringify(inv))

            ans.writeHead(302, {'location': '/inventory'})
            ans.end()
        })
    }
    else if(url.endsWith('.css')){
        const archive = await fs.readFile('.'+url)
        ans.setHeader('X-Content-Type-Options', 'nosniff')
        ans.setHeader('content-Type', 'text/css')
        ans.writeHead(200)
        ans.end(archive)
    }
})

server.listen(8080)