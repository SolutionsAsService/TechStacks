---
slug: "git-in-practice"
title: "Git"
level: "intermediate"
summary: "How Git stores history as snapshots, how branches and merges work, and the everyday commands for committing, branching, rebasing and sharing work."
minutes: 12
technologies: ["git", "github", "gitlab", "forgejo"]
glossary: []
further_reading: [{"title":"Pro Git, chapter 1: What is Git?","url":"https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F"},{"title":"Pro Git: basic branching and merging","url":"https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging"},{"title":"git-rebase reference","url":"https://git-scm.com/docs/git-rebase"}]
order: 12
---

## What Git is

Git is a distributed version control system. It records the history of a set of files so that you can see what changed, return to an earlier state, and combine work from several people. "Distributed" means every clone holds the full history, so most operations (commit, branch, log, diff) run locally without contacting a server.

## Snapshots, not differences

The Pro Git book explains that many older systems store a list of file changes over time, while Git thinks of its data as a series of snapshots of a miniature file system. When you commit, Git records what every tracked file looks like at that moment and stores a reference to that snapshot. Files that did not change are stored as a link to the identical earlier version.

Content is addressed by a checksum. Pro Git describes a 40-character hexadecimal SHA-1 hash calculated from the contents of a file or directory structure. A commit therefore names its content, its parent commit(s), an author and a message. Because each commit includes its parent's identifier, history forms a chain, and changing an old commit changes every identifier after it. (Git has also been moving towards SHA-256 object names; check the current Git documentation for the state of that work, which this lesson did not verify.)

## The three places a change lives

A file in a working repository sits in one of three areas:

```text
 working directory  --git add-->  staging area (index)  --git commit-->  repository (.git)
   (files you edit)               (what the next commit        (permanent history)
                                   will contain)
```

The staging area lets you build a commit deliberately: you can edit five files and commit only the two that belong together.

## First commands

```bash
git init                         # create a repository in the current folder
git status                       # what changed, what is staged
git add src/app.js README.md     # stage specific files
git commit -m "Add greeting"     # record a snapshot
git log --oneline --graph        # compact history
git diff                         # unstaged changes
git diff --staged                # staged changes
```

Write commit messages that say what and why. A short first line and an optional explanation below it is a widely used community convention, not a Git requirement.

## Branches are cheap pointers

A branch is a movable pointer to a commit. Creating one does not copy files; it adds a name. `HEAD` says which branch you are on, and a new commit moves that branch forward.

```text
          C---D   feature
         /
 A---B---E        main
```

```bash
git switch -c feature      # create and move to a branch
# ...edit, add, commit...
git switch main
git merge feature          # bring the work into main
git branch -d feature      # delete the pointer once merged
```

## Merging

If `main` has not moved since `feature` was created, Pro Git calls the merge a fast-forward: Git simply moves the `main` pointer ahead because there is no divergent work. If both branches have new commits, Git creates a merge commit with two parents. When the same lines were changed on both sides, Git stops and marks a conflict in the file. You edit the file to the intended content, `git add` it and `git commit`. Conflicts are a normal outcome of parallel work, not a sign of failure.

## Rebasing

`git rebase` reapplies your commits on top of another base. After `git rebase main` on the feature branch above, C and D are replayed after E as new commits, giving a straight line:

```text
 A---B---E---C'---D'
```

The commits C' and D' have new identifiers because their parent changed. The usual caution, also repeated in Git's own documentation, is to avoid rewriting commits that other people already have, since their copies will no longer match. Rebasing a private branch before sharing it is a common community convention; merging preserves the true shape of history. Teams choose one policy and apply it consistently.

## Working with remotes

A remote is another copy of the repository, usually on a server.

```bash
git clone https://example.org/team/project.git
git fetch origin                 # download new commits, change nothing locally
git pull                         # fetch, then integrate into the current branch
git push origin feature          # publish a branch
```

`fetch` is the safe way to look before you integrate. `push` is refused if it would discard commits the remote already has; resolve that by integrating first, not by forcing. If you must force after a rebase, `git push --force-with-lease` checks that the remote is where you last saw it.

## Undoing things

```bash
git restore README.md            # discard unstaged edits to a file
git restore --staged README.md   # unstage, keep the edit
git revert <commit>              # add a new commit that undoes an old one
git reflog                       # local record of where HEAD has been
```

`revert` is safe on shared history because it adds history rather than rewriting it. The reflog is a local safety net that often lets you recover a commit after a mistaken reset, though entries eventually expire.

## Pull requests and hosting

Git itself has no concept of a pull request. Hosting services add review workflows around branches: you push a branch, open a request to merge it, colleagues comment, automated checks run, and the host performs the merge. The same underlying Git operations apply, which is why the model carries across services.

## Related technologies

Git is the tool itself. Hosting and collaboration platforms built around it include GitHub, GitLab and Forgejo (a self-hostable forge). They differ in features, licensing and hosting model; see their technology pages. CI systems such as GitHub Actions react to pushes and pull requests.

## Sources

- Pro Git, "What is Git?": https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F
- Pro Git, "Basic Branching and Merging": https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging
- git-rebase documentation: https://git-scm.com/docs/git-rebase
