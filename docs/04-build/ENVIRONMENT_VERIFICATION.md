# Milestone 4.1 environment verification

Checked on 27 November 2026. The build runs on Windows x64, build 26300, with PowerShell and an existing Ubuntu 24.04 WSL distribution. The native workflow uses workspace-local runtimes where needed.

| Tool | Observed | Milestone impact |
| --- | --- | --- |
| PHP | XAMPP on PATH reports 8.1.25. The ignored portable runtime reports 8.4.28. | Activate the portable PHP before Composer, Artisan or Vite route generation. |
| PHP extensions | Portable PHP loaded Ctype, cURL, DOM, Fileinfo, Filter, Hash, Mbstring, OpenSSL, PCRE, PDO, Session, Tokenizer, XML and `pdo_pgsql` and ZIP. | Laravel, PostgreSQL and Composer platform checks passed. |
| Composer | 2.10.3 with portable PHP. | Manifest and lock validated. |
| Node and npm | Global Node 26.13.1 and npm 11.20.0. Verified portable Node 22.23.5 and npm 10.9.9 from the official Node SHA-256 manifest. | Node 22 matches the approved build family. |
| Python and pip | Native Python 3.13.13, global pip 26.2.1, workspace virtualenv pip 26.0.1. Ubuntu reports Python 3.12.3. | Fresh workspace environments passed the engine lock and tests on Windows and WSL. The image targets Python 3.12. |
| Git | 2.56.1.windows.1. | The existing repository was used for all local commits. |
| PostgreSQL | PostgreSQL and psql 18.0 at `C:/Program Files/PostgreSQL/18/bin`, outside PATH. | A dedicated cluster on loopback port 55432 ran the migrations and tests. The installed patch is for isolated local verification. Use a current supported patch for the release. |
| Docker | Docker CLI and desktop installation were absent from the checked Windows environment. No Docker CLI was present in the existing WSL distribution. | No container build or startup could run. |
| Compose | The Docker Compose plugin was absent. The official digest-verified standalone 5.8.0 CLI ran from an ignored project directory. | `config --quiet` passed and resolved `db`, `migrate`, `engine` and `web`. A Docker engine is still needed for the Compose runtime smoke. |

Laravel's official minimum is PHP 8.3, and this project's resolved baseline is PHP 8.4 with PostgreSQL PDO. The official React starter uses Fortify, Inertia, React, Tailwind and shadcn/ui. Vite's Node 22 floor is 22.12. [Laravel requirements](https://laravel.com/docs/13.x/deployment#laravel-php-requirements) · [Laravel starter kit](https://laravel.com/docs/13.x/starter-kits) · [Vite 8 requirements](https://vite.dev/blog/announcing-vite8#node-js-support) · [PostgreSQL support policy](https://www.postgresql.org/support/versioning/)

To add Docker Desktop and Compose on this workstation after approval, the Windows package command is `winget install --exact --id Docker.DockerDesktop`. Start Docker Desktop and verify `docker version` and `docker compose version` before running the [Compose startup commands](APPLICATION_FOUNDATION.md#start-with-docker-compose). The milestone did not change system settings or install system-wide packages. [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/) · [Compose installation](https://docs.docker.com/compose/install/)
