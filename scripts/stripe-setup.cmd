@echo off
title Minutama - Stripe
cd /d "%~dp0.."
node scripts\stripe-setup.mjs %1
echo.
echo You can close this window.
pause >nul
