# Contributing

Thanks for helping to make Lite Logos better. The most useful things you can send are clear bug reports and ideas.

| You want to | Go to |
| --- | --- |
| Ask for a logo | [Request a logo](https://litelogos.vercel.app/request-a-logo) |
| Ask to remove a logo you own | [Issues](https://github.com/rahmanhp/litelogos/issues/new/choose) |
| Report a bug or ask for a change | [Issues](https://github.com/rahmanhp/litelogos/issues/new/choose) |
| Ask a question or talk an idea through | [Discussions](https://github.com/rahmanhp/litelogos/discussions) |
| Report a security problem | [SECURITY.md](./SECURITY.md), not a public issue |

Does a logo look wrong or out of date? Name the brand, its type (Icon or Wordmark) and the package you use, and link to the
brand’s own page that shows the right one.

Components, fonts and icons have their own places: [Lite](https://github.com/rahmanhp/lite/issues),
[Lite Fonts](https://github.com/rahmanhp/litefonts/issues) and [Lite Icons](https://github.com/rahmanhp/liteicons/issues).

## Before you send code

Lite Logos is public to read, but not open source (see [LICENSE](./LICENSE)). One person looks after all of it.

- **Open an issue first** and wait for an answer. A pull request without one may be closed, however good it is.
- Keep it to one small thing: a bug, a typo, a missing label for screen readers. New logos and changes to a logo start
  as a logo request, not as a pull request.
- Send only your own work. When it is merged, it falls under the [LICENSE](./LICENSE) of this repository.

## Pull requests

1. Fork the repository and start from `dev`. Pull requests go to `dev`, never to `staging` or `main`.
2. Set it up with [DEVELOPMENT.md](./DEVELOPMENT.md), and run the checks it lists before you push. [TESTING.md](./TESTING.md)
   explains the tests.
3. Never edit a generated file by hand: `figma-plugin/ui.html` and the Swift files in `native/` are built by scripts.
4. Write commit messages as [Conventional Commits](https://www.conventionalcommits.org), such as `fix: keep the menu open`.
5. Fill in the pull request template, with a picture in Light and Dark when something looks different.

Never put passwords, tokens or personal data in a commit, an issue or a picture: everything here is public at once.
