"""Make tiny library files for the tests."""
from pathlib import Path

from libzim.writer import Creator, Hint, Item, StringProvider


class Page(Item):
    def __init__(self, path: str, content: str, mimetype: str) -> None:
        super().__init__()
        self._path, self._content, self._mimetype = path, content, mimetype

    def get_path(self) -> str:
        return self._path

    def get_title(self) -> str:
        return self._path

    def get_mimetype(self) -> str:
        return self._mimetype

    def get_contentprovider(self) -> StringProvider:
        return StringProvider(self._content)

    def get_hints(self) -> dict:
        return {Hint.FRONT_ARTICLE: self._mimetype == "text/html"}


def make_zim(target: Path, pages: dict[str, str], redirects: dict[str, str] | None = None, name: str = "test") -> Path:
    with Creator(target) as creator:
        creator.set_mainpath(next(iter(pages)))
        for path, content in pages.items():
            creator.add_item(Page(path, content, "application/json" if path.endswith(".json") else "text/html"))
        for path, to in (redirects or {}).items():
            creator.add_redirection(path, path, to, {Hint.FRONT_ARTICLE: False})
        creator.add_metadata("Name", name)
    return target
