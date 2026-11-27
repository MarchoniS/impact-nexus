# Session 007 — Local PHP runtime setup

| Field | Record |
| --- | --- |
| Date | 2026-11-27 |
| Scope | Developer requested PHP 8.4 for ImpactNexus alongside the existing XAMPP PHP 8.1. Design remains at the approval checkpoint. |
| Actual model and reasoning effort | Pending developer confirmation. |
| Capabilities used | Official source lookup, PowerShell configuration, archive hash verification, Git ignore checks and command-line runtime verification. |

Installed the official x64 NTS PHP 8.4.28 ZIP in `.local/php84/` after matching its published SHA-256. Created a local `php.ini` and a PowerShell activation script. The script selects the project runtime for its PowerShell process. PHP, configuration and activation helper are excluded by Git. The system PATH and XAMPP installation were not edited. [Official PHP 8.4 Windows downloads](https://www.php.net/downloads.php?os=windows&version=8.4)

Run `& .\.local\php84\Use-Php84.ps1` from the repository root in each ImpactNexus PowerShell session. Verified PHP 8.4.28, local configuration loading, Composer 2.10.3 using the portable PHP executable, the listed Laravel 13 server extensions, PostgreSQL PDO and ZIP. Build inputs such as Composer dependencies and the PostgreSQL server remain outside this runtime check. [Laravel 13 server requirements](https://laravel.com/framework/docs/13.x/deployment#laravel-php-requirements)
