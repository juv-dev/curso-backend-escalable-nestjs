import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { PokeApiAdapter, PokeApiFetchAdapter } from '../../typscript-intro/src/api/pokeApi.adapter'

const pokemons: Record<string, { id: number; name: string }> = {
  '4': { id: 4, name: 'charmander' },
  '1': { id: 1, name: 'bulbasaur' },
}

let server: Server
let baseUrl: string

beforeAll(async () => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined)
  server = createServer((req, res) => {
    const match = /^\/api\/v2\/pokemon\/(\d+)$/.exec(req.url ?? '')
    const pokemon = match ? pokemons[match[1]] : undefined
    res.setHeader('content-type', 'application/json')
    if (req.method === 'GET' && pokemon) {
      res.end(JSON.stringify(pokemon))
      return
    }
    res.statusCode = 404
    res.end(JSON.stringify({ message: 'Not Found' }))
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
})

afterAll(async () => {
  vi.restoreAllMocks()
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())))
})

describe('PokeApiFetchAdapter over HTTP', () => {
  it('should read a pokemon from a real HTTP server', async () => {
    const data = await new PokeApiFetchAdapter().get<{ id: number; name: string }>(`${baseUrl}/api/v2/pokemon/4`)

    expect(data).toEqual({ id: 4, name: 'charmander' })
  })

  it('should return the error body of an unknown pokemon', async () => {
    const data = await new PokeApiFetchAdapter().get<{ message: string }>(`${baseUrl}/api/v2/pokemon/999`)

    expect(data).toEqual({ message: 'Not Found' })
  })
})

describe('PokeApiAdapter over HTTP', () => {
  it('should read a pokemon from a real HTTP server', async () => {
    const data = await new PokeApiAdapter().get<{ id: number; name: string }>(`${baseUrl}/api/v2/pokemon/1`)

    expect(data).toEqual({ id: 1, name: 'bulbasaur' })
  })

  it('should reject when the server answers 404', async () => {
    await expect(new PokeApiAdapter().get(`${baseUrl}/api/v2/pokemon/999`)).rejects.toMatchObject({
      response: { status: 404, data: { message: 'Not Found' } },
    })
  })
})
