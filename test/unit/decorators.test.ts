import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('class decorator', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should replace the decorated class behaviour when screaming', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/05-decorators')

    vi.mocked(console.log).mockClear()
    new Pokemon(1, 'Bulbasaur').scream()

    expect(console.log).toHaveBeenCalledWith('NO QUIERO!!')
  })

  it('should replace the decorated class behaviour when speaking', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/05-decorators')

    vi.mocked(console.log).mockClear()
    new Pokemon(1, 'Bulbasaur').speak()

    expect(console.log).toHaveBeenCalledWith('NO QUIERO HABLAR!!')
  })

  it('should keep the constructor arguments on the replacement class', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/05-decorators')

    const pokemon = new Pokemon(1, 'Bulbasaur')

    expect(pokemon.id).toBe(1)
    expect(pokemon.name).toBe('Bulbasaur')
  })

  it('should expose the exported instance already created', async () => {
    const { charmander } = await import('../../typscript-intro/src/bases/05-decorators')

    expect(charmander.name).toBe('Charmander')
  })
})

describe('method decorator', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should warn with the deprecation reason when a decorated method is called', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/06-decorators2')

    vi.mocked(console.warn).mockClear()
    new Pokemon(4, 'Charmander').speak()

    expect(console.warn).toHaveBeenCalledWith('Method speak is deprecated with reason: Most use speak2 method instead')
  })

  it('should still run the original method after the warning', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/06-decorators2')

    new Pokemon(4, 'Charmander').speak2()

    expect(console.log).toHaveBeenCalledWith('Charmander, Charmander!!!')
  })

  it('should use a different reason for each decorated method', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/06-decorators2')

    new Pokemon(4, 'Charmander').speak2()

    expect(console.warn).toHaveBeenCalledWith('Method speak2 is deprecated with reason: Most use speak3 method instead')
  })

  it('should not warn when calling a method that is not decorated', async () => {
    const { Pokemon } = await import('../../typscript-intro/src/bases/06-decorators2')
    vi.mocked(console.warn).mockClear()

    new Pokemon(4, 'Charmander').scream()

    expect(console.warn).not.toHaveBeenCalled()
    expect(console.log).toHaveBeenCalledWith('CHARMANDER!!')
  })
})
