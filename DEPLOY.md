# Deploy GeoInTime to the Hostinger VPS

Production runs at `/var/www/geointime` under pm2 process `geointime`. A push to `main` runs `.github/workflows/deploy.yml`, which SSHes into the VPS and runs `/var/www/geointime/deploy.sh`. The workflow fails if that script exits non-zero.

`deploy.sh` must build with `NITRO_PRESET=node-server`. Without that preset the server bundle is not created and nginx returns 502. The script must also leave the checked-out commit in place: a rollback checks out an older commit and then runs the same script.

## GitHub secrets

In the GitHub repository: Settings → Secrets and variables → Actions → New repository secret.

| Secret | Value |
| --- | --- |
| `VPS_HOST` | VPS IP or hostname |
| `VPS_USER` | SSH user that can read `/var/www/geointime` and run `deploy.sh` and `pm2` |
| `VPS_SSH_KEY` | Private half of the deploy key, including the `BEGIN` and `END` lines |

Paste the private key as multiple lines. Do not replace newlines with the two characters `\n`.

## Create the SSH deploy key on the VPS

Run this on the VPS as the deploy user. It creates a key used only by GitHub Actions.

```sh
ssh-keygen -t ed25519 -f ~/.ssh/geointime_deploy -C "github-actions-geointime" -N ""
cat ~/.ssh/geointime_deploy.pub >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
cat ~/.ssh/geointime_deploy
```

Copy the private key (`~/.ssh/geointime_deploy`) into the `VPS_SSH_KEY` secret, then delete that private file from the VPS if you do not want it stored there. The public key stays in `authorized_keys`.

Confirm the app directory is a git checkout of this repository and that `deploy.sh` is executable:

```sh
cd /var/www/geointime
git remote -v
git status
chmod +x deploy.sh
```

## Roll back

On the VPS, check out the last good commit and run the same script the workflow runs:

```sh
cd /var/www/geointime
git checkout <commit>
bash deploy.sh
```

`<commit>` is the full or short SHA from `git log`. If `deploy.sh` always pulls `origin/main`, stop it from doing that on a rollback, or the checkout will be overwritten before the build.

## Logs

```sh
pm2 logs geointime
pm2 status geointime
```

`pm2 logs geointime --lines 200` shows the recent server output. A failed GitHub Actions run shows the SSH and `deploy.sh` output under the Deploy workflow for that push.
