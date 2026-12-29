# Contributing

Read [development](dev_notes/DEVELOPMENT_GUIDE.md), [content governance](dev_notes/CONTENT_GUIDE.md) and [roadmap](dev_notes/ROADMAP.md). Search existing issues before opening a new one. Prefer one scoped PR linked to a roadmap ID or issue; include acceptance criteria, test results, accessibility impact and theological editorial changes. Run npm lint/build and Node dataset tests. Use synthetic test data only. Never submit private notes, credentials or unlicensed material. Licensing remains pending. Review is required before merging.
## Work from a GitHub fork

1. Use **Fork** on [well-of-christ](https://github.com/Sankofa-Digital-Studio/well-of-christ). Keep the existing default branch. Check whether your fork has Actions or deployments enabled before pushing. Never copy service credentials.
2. Replace YOUR-ACCOUNT with your GitHub name and start from the current upstream development branch.

```sh
git clone https://github.com/YOUR-ACCOUNT/well-of-christ.git
cd well-of-christ
git remote add upstream https://github.com/Sankofa-Digital-Studio/well-of-christ.git
git fetch upstream --tags
git switch -c fix/study-example upstream/dev
git remote -v
```

3. Use the [development checks](dev_notes/DEVELOPMENT_GUIDE.md). Review the diff, stage only intended files and commit. Keep the public dataset and private systems separate.
4. Before submitting, fetch upstream again. Run the push command only after the merge succeeds and checks pass.

```sh
git fetch upstream
git merge --ff-only upstream/dev
git push -u origin HEAD
```

If fast-forward fails, inspect both histories with `git log --left-right --oneline HEAD...upstream/dev`. Merge reviewed changes with `git merge upstream/dev` and retest before pushing. Never force a shared branch. Open the PR from the fork branch into upstream **dev**. Link the issue, include synthetic evidence and identify anything unverified. Release owners promote the same reviewed commit to preview and main.
