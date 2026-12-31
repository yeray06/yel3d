export const hacerSlug = (t: string) =>
  t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' y ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '')
export const usuarioValido = (s: string) => /^[a-z0-9]+([.-][a-z0-9]+)*$/.test(s) && s.length >= 3 && s.length <= 40
