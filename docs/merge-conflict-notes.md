# Merge Conflict Note

**What happened:** I created two branches from the same commit of `main`:
`docs/readme-run-instructions` and `docs/readme-api-endpoints`. Both replaced the same placeholder
line in `README.md`. After the first Pull Request was merged, GitHub reported that the second one had
conflicts and could not be merged automatically, and `git merge main` reported a conflict in `README.md`.

**How I resolved it:** I merged `main` into my branch, opened `README.md`, and kept both changes
(the run instructions first, the API table after them) while removing the conflict markers
(`<<<<<<<`, `=======`, `>>>>>>>`). Then I ran `git add`, committed the merge, pushed, and merged the Pull Request.

**What I learned:** Conflicts happen when two branches change the same lines. Small branches that are
merged quickly make them less likely, and resolving one means deciding by hand what the final text should be.