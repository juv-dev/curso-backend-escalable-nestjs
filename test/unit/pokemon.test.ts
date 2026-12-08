import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const axiosMock = vi.hoisted(() => ({ get: vi.fn() }))

vi.mock('axios', () => ({ default: axiosMock }))

const moves = [{ move: { name: 'scratch', url: 'https://pokeapi.co/api/v2/move/10/' }, version_group_details: [] }]

describe.each([
  { name: 'classes', load: () => import('../../typscript-intro/src/bases/03-classes') },
  { name: 'injection', load: () => import('../../typscript-intro/src/bases/04-injection') },
])('$name Pokemon', ({ load }) => {
  beforeEach(() => {
    vi.resetModules()
    axiosMock.get.mockReset()
    axiosMock.get.mockResolvedValue({ data: { moves } })
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should build the image url from the id', async () => {
    const { charmander } = await load()

    expect(charmander.imageUrl).toBe('https://pokemon.com/4.jpg')
  })

  it('should expose the id and the name it was created with', async () => {
    const { charmander } = await load()

    expect(charmander.id).toBe(4)
    expect(charmander.name).toBe('Charmander')
  })

  it('should scream the name in upper case', async () => {
    const { charmander } = await load()

    charmander.scream()

    expect(console.log).toHaveBeenCalledWith('CHARMANDER!!!')
  })

  it('should speak the name twice', async () => {
    const { charmander } = await load()

    charmander.speak()

    expect(console.log).toHaveBeenCalledWith('Charmander, Charmander')
  })

  it('should return the moves from the pokeapi response', async () => {
    const { charmander } = await load()

    await expect(charmander.getMoves()).resolves.toEqual(moves)
  })

  it('should query the pokemon 4 endpoint', async () => {
    const { charmander } = await load()
    axiosMock.get.mockClear()

    await charmander.getMoves()

    expect(axiosMock.get).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon/4')
  })
})

describe('injection Pokemon with a custom adapter', () => {
  beforeEach(() => {
    vi.resetModules()
    axiosMock.get.mockReset()
    axiosMock.get.mockResolvedValue({ data: { moves: [] } })
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should delegate the request to the injected adapter', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/04-injection')
    const http = { get: vi.fn().mockResolvedValue({ moves }) }

    const result = await new Pokemon(25, 'Pikachu', http).getMoves()

    expect(http.get).toHaveBeenCalledWith('https://pokeapi.co/api/v2/pokemon/4')
    expect(result).toEqual(moves)
  })

  it('should not touch axios when another adapter is injected', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/04-injection')
    axiosMock.get.mockClear()
    const http = { get: vi.fn().mockResolvedValue({ moves: [] }) }

    await new Pokemon(25, 'Pikachu', http).getMoves()

    expect(axiosMock.get).not.toHaveBeenCalled()
  })

  it('should propagate an adapter failure', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/04-injection')
    const http = { get: vi.fn().mockRejectedValue(new Error('offline')) }

    await expect(new Pokemon(25, 'Pikachu', http).getMoves()).rejects.toThrow('offline')
  })
})
