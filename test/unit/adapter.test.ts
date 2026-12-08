import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import axiosMock from '../__mocks__/axios'

vi.mock('axios', async () => await import('../__mocks__/axios'))

const { PokeApiAdapter, PokeApiFetchAdapter } = await import('../../typscript-intro/src/api/pokeApi.adapter')

describe('PokeApiFetchAdapter', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('should request the given url with fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ json: async () => ({ id: 4 }) })
    vi.stubGlobal('fetch', fetchMock)

    await new PokeApiFetchAdapter().get('https://pokeapi.co/api/v2/pokemon/4')

    expect(fetchMock).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon/4')
  })

  it('should return the parsed body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => ({ id: 4 }) }))

    const data = await new PokeApiFetchAdapter().get<{ id: number }>('https://pokeapi.co/api/v2/pokemon/4')

    expect(data).toEqual({ id: 4 })
  })

  it('should propagate a failure while reading the body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ json: async () => Promise.reject(new Error('bad json')) }))

    await expect(new PokeApiFetchAdapter().get('https://pokeapi.co/api/v2/pokemon/4')).rejects.toThrow('bad json')
  })
})

describe('PokeApiAdapter', () => {
  beforeEach(() => {
    axiosMock.get.mockReset()
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should request the given url with axios', async () => {
    axiosMock.get.mockResolvedValue({ data: { id: 4 } })

    await new PokeApiAdapter().get('https://pokeapi.co/api/v2/pokemon/4')

    expect(axiosMock.get).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon/4')
  })

  it('should return only the response data', async () => {
    axiosMock.get.mockResolvedValue({ data: { id: 4 }, status: 200 })

    const data = await new PokeApiAdapter().get<{ id: number }>('https://pokeapi.co/api/v2/pokemon/4')

    expect(data).toEqual({ id: 4 })
  })

  it('should propagate a failed request', async () => {
    axiosMock.get.mockRejectedValue(new Error('network down'))

    await expect(new PokeApiAdapter().get('https://pokeapi.co/api/v2/pokemon/4')).rejects.toThrow('network down')
  })

  it.each([
    ['post', (adapter: InstanceType<typeof PokeApiAdapter>) => adapter.post('/x', {})],
    ['patch', (adapter: InstanceType<typeof PokeApiAdapter>) => adapter.patch('/x', {})],
    ['delete', (adapter: InstanceType<typeof PokeApiAdapter>) => adapter.delete('/x')],
  ])('should resolve without side effects on %s', async (_name, call) => {
    await expect(call(new PokeApiAdapter())).resolves.toBeUndefined()
    expect(axiosMock.get).not.toHaveBeenCalled()
  })
})
