
interface IFindPositionRegexSet {
  start: RegExp;
  line: RegExp;
  end: RegExp;
};

export default class TextHelper {
  
  /**
   * Strip quotes at the beginning and end of the string
   * 
   * @param value 
   */
  public static stripQuotes(value: string): string {
    // Strip the comma
    if (value.endsWith(",")) {
      value = value.substring(0, value.length - 1);
    }

    if ((value.startsWith(`'`) && value.endsWith(`'`)) || 
        (value.startsWith(`"`) && value.endsWith(`"`)) || 
        (value.startsWith("`") && value.endsWith("`"))) {
      return value.substring(1, value.length - 1);
    }

    return value;
  }

  /**
   * Strip the comment behind a quoted string
   *
   * @param value
   */
  public static stripComment(value: string): string {
    // The quoted string, an optional comma and the start of the comment
    const matches = value.match(/^((["'`])(?:\\.|(?!\2)[^\\])*\2)(?:\s*,)?\s*\/[/*]/);
    return matches !== null ? matches[1] : value;
  }

  /**
   * Escape line breaks, double quotes and backslashes that are not part of an escape, so the value can be used in a double quoted string in a locale file
   *
   * @param value
   */
  public static escapeValue(value: string | null): string {
    // Excel cells can also contain numbers
    return String(value)
      // Values that were exported from a locale file can already contain escapes, like \" or \u00e9
      .replace(/\\(?:u[\da-fA-F]{4}|u\{[\da-fA-F]+\}|x[\da-fA-F]{2}|[^ux\r\n])|["\\]/g, match => match.length === 1 ? `\\${match}` : match)
      .replace(/\r\n|\r|\n/g, "\\n");
  }

  //start: "declare interface {", line: "some_id: string;", end: "}" 
  public static findPositionTs : IFindPositionRegexSet = {
    start: /^\s*declare\s*interface\s*(\w+)\s*\{\s*$/,
    line:  /^\s*(\w+)\s*\:\s*string\s*;\s*$/,
    end:   /^\s*(\})\s*$/,
  };
  
  //start: "return {", line: "some_id: string,", end: "}" 
  public static findPositionJs : IFindPositionRegexSet = {
    start: /^\s*(return\s*\{)\s*$/,
    line:  /^\s*(\w+)\s*\:.*,\s*$/,
    end:   /^\s*(\})\s*;\s*$/,
  };

    // find proper position for inserting text in typescript file
  public static findInsertPosition(fileLines: string[], localeKey: string, regexSet: IFindPositionRegexSet): number {

    let result = -1;
    let inScope = false;
    for (let row = 0; row < fileLines.length; ++row) {
      const line = fileLines[row];

      if (inScope) {
        const idMatches = line.match(regexSet.line);
        if (idMatches !== null && idMatches.length > 1) {
          const rowKey = idMatches[1];
          if (rowKey.toLowerCase() < localeKey.toLowerCase()) {
            result = row;
          }
        }

        const endMatches = line.match(regexSet.end);
        if (endMatches !== null && endMatches.length > 1) {
          inScope = false;
        }
      }

      const startMatches = line.match(regexSet.start);
      if (startMatches !== null && startMatches.length > 1) {
        result = row;
        inScope = true;
      }
     
    }

    return result;
  }

}