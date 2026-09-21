@echo off
REM Optional: copy photoreal generated PNGs into this folder (if you prefer them over SVGs)
mkdir "%~dp0assets" 2>nul
copy /Y "%USERPROFILE%\.cursor\projects\d-Siva-Sunil-Academics-IIT-BHU-Code\assets\blog-linear-hero.png" "%~dp0assets\"
copy /Y "%USERPROFILE%\.cursor\projects\d-Siva-Sunil-Academics-IIT-BHU-Code\assets\blog-actuation-progression.png" "%~dp0assets\"
copy /Y "%USERPROFILE%\.cursor\projects\d-Siva-Sunil-Academics-IIT-BHU-Code\assets\blog-control-loop.png" "%~dp0assets\"
echo Done.
pause
