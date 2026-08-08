<#
.SYNOPSIS
    Serves this site over http://localhost so it previews the way it actually deploys.

.DESCRIPTION
    Opening the pages straight off disk (file://) mostly works, but the YouTube embeds
    do NOT: YouTube sends a null origin for file:// pages and the player refuses to
    start, showing "Error 153 - Video player configuration error". Serving over HTTP
    gives the page a real origin and the videos play.

    Uses only .NET's HttpListener, so it needs no Python, Node, or anything installed.

.EXAMPLE
    .\tools\serve.ps1
    .\tools\serve.ps1 -Port 8080
#>
param(
    [int]$Port = 4173,
    [string]$Root = (Split-Path $PSScriptRoot -Parent)
)

$types = @{
    '.html'  = 'text/html; charset=utf-8'
    '.css'   = 'text/css; charset=utf-8'
    '.js'    = 'text/javascript; charset=utf-8'
    '.svg'   = 'image/svg+xml'
    '.jpg'   = 'image/jpeg'
    '.jpeg'  = 'image/jpeg'
    '.png'   = 'image/png'
    '.gif'   = 'image/gif'
    '.webp'  = 'image/webp'
    '.woff2' = 'font/woff2'
    '.pdf'   = 'application/pdf'
    '.xml'   = 'application/xml'
    '.txt'   = 'text/plain; charset=utf-8'
    '.mp4'   = 'video/mp4'
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")

try {
    $listener.Start()
} catch {
    Write-Error "Could not bind port $Port. Is something already using it? Try -Port 8080."
    exit 1
}

Write-Host ""
Write-Host "  Serving $Root" -ForegroundColor Gray
Write-Host "  http://localhost:$Port/" -ForegroundColor Magenta
Write-Host "  Ctrl+C to stop." -ForegroundColor Gray
Write-Host ""

try {
    while ($listener.IsListening) {
        $ctx = $listener.GetContext()
        $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
        if ($rel -eq '') { $rel = 'index.html' }

        # Keep requests inside the site root
        $path = [IO.Path]::GetFullPath((Join-Path $Root $rel))
        if (-not $path.StartsWith([IO.Path]::GetFullPath($Root))) {
            $ctx.Response.StatusCode = 403
            $ctx.Response.OutputStream.Close()
            continue
        }

        if (Test-Path $path -PathType Leaf) {
            $ext = [IO.Path]::GetExtension($path).ToLower()
            $ctx.Response.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
            $bytes = [IO.File]::ReadAllBytes($path)
            $ctx.Response.StatusCode = 200
            $ctx.Response.ContentLength64 = $bytes.Length
            $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $ctx.Response.StatusCode = 404
            $msg = [Text.Encoding]::UTF8.GetBytes("404 Not Found: $rel")
            $ctx.Response.ContentType = 'text/plain; charset=utf-8'
            $ctx.Response.OutputStream.Write($msg, 0, $msg.Length)
        }

        $colour = if ($ctx.Response.StatusCode -eq 200) { 'DarkGray' } else { 'Yellow' }
        Write-Host "  $($ctx.Response.StatusCode) $rel" -ForegroundColor $colour
        $ctx.Response.OutputStream.Close()
    }
} finally {
    $listener.Stop()
    $listener.Close()
}
