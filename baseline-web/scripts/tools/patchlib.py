"""Tiny search/replace helper used while refactoring: blank lines between the lines of `old` are optional."""
import re
import sys


class Patcher:
    def __init__(self, path: str):
        self.path = path
        self.s = open(path, encoding='utf-8').read()

    def rep(self, old: str, new: str, count: int = 1) -> None:
        lines = old.split('\n')
        pattern = r'\n(?:[ \t]*\n)*'.join(re.escape(line) for line in lines)
        found = list(re.finditer(pattern, self.s))
        if len(found) != count:
            sys.exit(f'{self.path}: expected {count} match(es), got {len(found)} for: {old[:90]!r}')
        self.s = re.sub(pattern, lambda _m: new, self.s)

    def save(self) -> None:
        open(self.path, 'w', encoding='utf-8').write(self.s)
        print(f'patched {self.path}')
