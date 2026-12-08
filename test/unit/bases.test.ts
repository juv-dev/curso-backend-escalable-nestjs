import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

describe('types base', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should reassign the name before building the template', async () => {
    const { name } = await import('../../typscript-intro/src/bases/01-types')

    expect(name).toBe('Melissa')
  })

  it('should interpolate values and expressions in the template', async () => {
    const { templateString } = await import('../../typscript-intro/src/bases/01-types')

    expect(templateString).toContain('inyectar valores Melissa')
    expect(templateString).toContain('expresiones 2')
    expect(templateString).toContain('números: 35')
    expect(templateString).toContain('booleanos: true')
  })

  it('should print the template once on load', async () => {
    const { templateString } = await import('../../typscript-intro/src/bases/01-types')

    expect(console.log).toHaveBeenCalledWith(templateString)
  })
})

describe('objects base', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should expose the pokemon ids', async () => {
    const { pokemonIds } = await import('../../typscript-intro/src/bases/02-objects')

    expect(pokemonIds).toEqual([1, 20, 30, 34, 66])
  })

  it('should list charmander before bulbasaur', async () => {
    const { pokemons, charmander, bulbasaur } = await import('../../typscript-intro/src/bases/02-objects')

    expect(pokemons).toEqual([charmander, bulbasaur])
  })

  it('should print the list once on load', async () => {
    const { pokemons } = await import('../../typscript-intro/src/bases/02-objects')

    expect(console.log).toHaveBeenCalledWith(pokemons)
  })
})

describe('entry point', () => {
  beforeEach(() => {
    vi.resetModules()
    document.body.innerHTML = '<div id="app"></div>'
    vi.spyOn(console, 'log').mockImplementation(() => undefined)
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render the greeting with the pokemon name and id', async () => {
    await import('../../typscript-intro/src/main')

    expect(document.querySelector('#app h1')?.textContent).toBe('Hello Charmander 4!')
  })

  it('should render the documentation link', async () => {
    await import('../../typscript-intro/src/main')

    expect(document.querySelector('#app a')?.getAttribute('href')).toBe('https://vitejs.dev/guide/features.html')
  })
})
