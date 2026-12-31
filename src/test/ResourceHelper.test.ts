import * as assert from 'assert';
import ResourceHelper from '../helpers/ResourceHelper';

suite('ResourceHelper.getKeyValuePairs tests', () => {

  const getValues = (lines: string[]): string[] => {
    const contents = ['define([], function() {', '  return {', ...lines, '  };', '});'].join('\n');
    return ResourceHelper.getKeyValuePairs(contents).map(pair => pair.value);
  };

  test('comment behind a label', () => {
    const actual = getValues([
      '    AAA: "one", // the title',
      '    BBB: \'two\',//"the title"',
      '    CCC: `three` /* the title */,',
      '    DDD: "four" // the title'
    ]);
    assert.deepStrictEqual(actual, ['one', 'two', 'three', 'four']);
  });

  test('slashes in a label', () => {
    const actual = getValues([
      '    AAA: "https://one",',
      '    BBB: "one // two", // the title',
      '    CCC: "say \\"hi\\" // now"'
    ]);
    assert.deepStrictEqual(actual, ['https://one', 'one // two', 'say \\"hi\\" // now']);
  });
});
