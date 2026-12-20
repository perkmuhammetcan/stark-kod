import { csvFileName, istanbulStamp, toCsv } from './csv';

describe('csv', () => {
  it('başlık + satırlar, ; ayırıcı ve CRLF', () => {
    expect(
      toCsv(
        ['Sayfa', 'Görüntüleme'],
        [
          ['/', 5],
          ['/iletisim', 2],
        ],
      ),
    ).toBe('Sayfa;Görüntüleme\r\n/;5\r\n/iletisim;2');
  });

  it('ayırıcı, tırnak ve satır sonu içeren hücreleri tırnaklar', () => {
    expect(toCsv(['a'], [['x;y'], ['"tırnak"'], ['iki\nsatır']])).toBe(
      'a\r\n"x;y"\r\n"""tırnak"""\r\n"iki\nsatır"',
    );
  });

  it('formül enjeksiyonunu etkisizleştirir, sayıları ve boşları korur', () => {
    expect(toCsv(['a', 'b', 'c'], [['=HYPERLINK("x")', -3, null]])).toBe(
      'a;b;c\r\n"\'=HYPERLINK(""x"")";-3;',
    );
    expect(toCsv(['a'], [['@cmd'], ['+1']])).toBe("a\r\n'@cmd\r\n'+1");
  });

  it('ondalıklar virgülle yazılır', () => {
    expect(toCsv(['oran'], [[0.5], [243.25], [1 / 3]])).toBe('oran\r\n0,5\r\n243,25\r\n0,3333');
  });

  it('dosya adı aralığı içerir', () => {
    expect(csvFileName('sayfalar', '2026-12-01', '2026-12-07')).toBe(
      'stark-kod-sayfalar-2026-12-01_2026-12-07.csv',
    );
  });

  it('zaman damgası İstanbul saatine göre', () => {
    expect(istanbulStamp('2026-12-09T21:00:00Z', false)).toBe('2026-12-10');
    expect(istanbulStamp('2026-12-10T11:00:00Z', true)).toBe('2026-12-10 14:00');
  });
});
