import { highlight, splitText } from './lessons';

describe('splitText', () => {
  it('separa el texto plano del código entre comillas invertidas', () => {
    expect(splitText('usa `pin` y `scrub`')).toEqual([
      { text: 'usa ', code: false },
      { text: 'pin', code: true },
      { text: ' y ', code: false },
      { text: 'scrub', code: true },
      { text: '', code: false },
    ]);
  });
});

describe('highlight', () => {
  it('no pierde ni un carácter', () => {
    const code = `const x = 'a'; // comentario\n<span data-anchor="punto"></span>`;
    expect(
      highlight(code)
        .map((t) => t.text)
        .join(''),
    ).toBe(code);
  });

  it('reconoce palabras clave, cadenas, números y comentarios', () => {
    const kinds = highlight(`let n = 0.8; // hola 'x'`)
      .filter((t) => t.kind)
      .map((t) => t.kind);
    expect(kinds).toEqual(['k', 'n', 'c']);
  });
});
